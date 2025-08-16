// Fetch-based OpenAI-compatible client (default)
// Expects environment variable VITE_OPENAI_BASE_URL and VITE_OPENAI_API_KEY

export type ChatCompletionMessageParam = {
    role: 'system' | 'user' | 'assistant'
    content: string
}

export async function streamChatCompletion(
    messages: ChatCompletionMessageParam[],
    opts?: { model?: string; temperature?: number },
    signal?: AbortSignal
): Promise<ReadableStreamDefaultReader<string>> {
    const base = import.meta.env.VITE_OPENAI_BASE_URL || 'https://api.openai.com/v1'
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY
    if (!apiKey) throw new Error('VITE_OPENAI_API_KEY is not set')

    const res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: opts?.model || 'gpt-4o-mini',
            temperature: opts?.temperature ?? 0.7,
            stream: true,
            messages,
        }),
        signal,
    })
    if (!res.ok || !res.body) {
        const text = await res.text()
        throw new Error(`API error: ${res.status} ${text}`)
    }

    type ChatCompletionChunk = {
        id: string
        object: 'chat.completion.chunk'
        choices: Array<{ delta: { content?: string }; index: number; finish_reason: string | null }>
    }

    const reader = res.body
        .pipeThrough(new TextDecoderStream())
        .pipeThrough(
            new TransformStream<string, string>({
                transform(chunk, controller) {
                    // Server-Sent Events parsing for OpenAI-compatible stream
                    const lines = chunk.split(/\n/)
                    for (const l of lines) {
                        const line = l.trim()
                        if (!line || !line.startsWith('data:')) continue
                        const data = line.slice(5).trim()
                        if (data === '[DONE]') continue
                        try {
                            const parsed: ChatCompletionChunk = JSON.parse(data)
                            const piece = parsed.choices?.[0]?.delta?.content
                            if (piece) controller.enqueue(piece)
                        } catch {
                            // ignore malformed SSE lines
                        }
                    }
                },
            })
        )
        .getReader()

    return reader
}

export async function createImage(prompt: string): Promise<string> {
    const base = import.meta.env.VITE_OPENAI_BASE_URL || 'https://api.openai.com/v1'
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY
    if (!apiKey) throw new Error('VITE_OPENAI_API_KEY is not set')
    const res = await fetch(`${base}/images/generations`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({prompt, size: '1024x1024'}),
    })
    if (!res.ok) throw new Error(`Image API error: ${res.status}`)
    const data = await res.json()
    const url = data?.data?.[0]?.url
    if (!url) throw new Error('No image URL in response')
    return url
}

export async function listModels(): Promise<string[]> {
    const base = import.meta.env.VITE_OPENAI_BASE_URL || 'https://api.openai.com/v1'
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY
    if (!apiKey) throw new Error('VITE_OPENAI_API_KEY is not set')
    const res = await fetch(`${base}/models`, {
        headers: {
            Authorization: `Bearer ${apiKey}`,
        },
    })
    if (!res.ok) {
        const text = await res.text()
        throw new Error(`Models API error: ${res.status} ${text}`)
    }
    const data = await res.json()
    const ids: string[] = (data?.data ?? [])
        .map((m: { id: string }) => m.id)
        .filter((id: string) => /gpt/i.test(id) || id.startsWith('o'))
        .filter((id: string) => !/embedding|whisper|tts|speech|audio|moderation/i.test(id))
        .sort((a: string, b: string) => a.localeCompare(b))
    return ids.length ? ids : ['gpt-4o-mini']
}
