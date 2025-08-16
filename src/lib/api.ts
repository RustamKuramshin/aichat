// Selector module that chooses API implementation based on VITE_API_IMPL
// Values: 'fetch' (default) or 'sdk'
// Importers should use: import { streamChatCompletion, createImage } from './api'

import * as fetchImpl from './api_fetch'
import * as sdkImpl from './api_openai'

export type ChatCompletionMessageParam = fetchImpl.ChatCompletionMessageParam

const USE_SDK = (import.meta.env.VITE_API_IMPL as string | undefined) === 'sdk'

export function streamChatCompletion(
    messages: fetchImpl.ChatCompletionMessageParam[],
    opts?: { model?: string; temperature?: number },
    signal?: AbortSignal
): Promise<ReadableStreamDefaultReader<string>> {
    if (USE_SDK) return sdkImpl.streamChatCompletion(messages, opts, signal)
    return fetchImpl.streamChatCompletion(messages, opts, signal)
}

export function createImage(prompt: string): Promise<string> {
    if (USE_SDK) return sdkImpl.createImage(prompt)
    return fetchImpl.createImage(prompt)
}

export function listModels(): Promise<string[]> {
    if (USE_SDK) return sdkImpl.listModels()
    return fetchImpl.listModels()
}
