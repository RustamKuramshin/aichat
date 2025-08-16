import OpenAI from 'openai'

export type ChatCompletionMessageParam = {
    role: 'system' | 'user' | 'assistant'
    content: string
}

function getClient() {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
    const baseURL = (import.meta.env.VITE_OPENAI_BASE_URL as string | undefined) || undefined
    if (!apiKey) throw new Error('VITE_OPENAI_API_KEY is not set')
    const client = new OpenAI({apiKey, baseURL, dangerouslyAllowBrowser: true})
    return client
}

export async function streamChatCompletion(
    messages: ChatCompletionMessageParam[],
    opts?: { model?: string; temperature?: number },
    signal?: AbortSignal
): Promise<ReadableStreamDefaultReader<string>> {
    const client = getClient()
    const model = opts?.model || 'gpt-4o-mini'
    const temperature = opts?.temperature ?? 0.7

    // Create a browser ReadableStream and pump chunks from SDK stream into it
    const rs = new ReadableStream<string>({
        async start(controller) {
            try {
                // Note: the SDK supports streaming via async iterable
                const stream = await client.chat.completions.create(
                    {
                        model,
                        temperature,
                        messages,
                        stream: true,
                    },
                    // SDK supports fetch options; pass signal when available so abort works
                    {signal}
                )

                for await (const chunk of stream) {
                    const piece = chunk.choices?.[0]?.delta?.content
                    if (piece) controller.enqueue(piece)
                }
                controller.close()
            } catch (err: unknown) {
                // If aborted, just close silently
                const e = err as { name?: string; message?: string }
                if (e?.name === 'AbortError' || e?.message?.includes?.('aborted')) {
                    try {
                        controller.close()
                    } catch { /* noop */
                    }
                    return
                }
                controller.error(err)
            }
        },
        cancel() {
            // consumer canceled - nothing special here; AbortSignal handles upstream
        },
    })

    return rs.getReader()
}

export async function createImage(prompt: string): Promise<string> {
    const client = getClient()
    const res = await client.images.generate({prompt, size: '1024x1024'})
    const url = res.data?.[0]?.url
    if (!url) throw new Error('No image URL in response')
    return url
}

export async function listModels(): Promise<string[]> {
    const client = getClient()
    const list = await client.models.list()
    // Filter likely chat models: include ids with 'gpt' or starting with 'o', exclude embeddings/whisper/tts/moderation
    const ids = list.data
        .map((m) => m.id)
        .filter((id) => /gpt/i.test(id) || id.startsWith('o'))
        .filter((id) => !/embedding|whisper|tts|speech|audio|moderation/i.test(id))
        .sort((a, b) => a.localeCompare(b))
    // Fallback to default if none
    return ids.length ? ids : ['gpt-4o-mini']
}
