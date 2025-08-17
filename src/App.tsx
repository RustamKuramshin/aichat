import {useEffect, useMemo, useRef, useState} from 'react'
import styles from './AppLayout.module.css'
import {type ChatItem, Sidebar} from './components/Sidebar'
import {TopBar} from './components/TopBar'
import {ChatView, type Message} from './components/ChatView'
import {type Mode, PromptBar} from './components/PromptBar'
import './theme.css'
import {createImage, streamChatCompletion, listModels} from './lib/api'

function App() {
    const [chats, setChats] = useState<ChatItem[]>([])
    const [activeChatId, setActiveChatId] = useState<string | undefined>(undefined)
    const [messages, setMessages] = useState<Record<string, Message[]>>({})
    const [mode, setMode] = useState<Mode>('chat')
    const [loading, setLoading] = useState(false)
    const abortRef = useRef<AbortController | null>(null)

    const [models, setModels] = useState<string[]>([])
    const [model, setModel] = useState<string>(() => localStorage.getItem('model') || 'gpt-4o-mini')
    const [temperature, setTemperature] = useState<number>(() => {
        const saved = localStorage.getItem('temperature')
        const t = saved != null ? parseFloat(saved) : 0.7
        return Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0.7
    })

    useEffect(() => {
        let cancelled = false
        ;(async () => {
            try {
                const list = await listModels()
                if (!cancelled) setModels(list)
                // If current model not in list, set to first available
                if (!cancelled && list.length && !list.includes(model)) {
                    setModel(list[0])
                }
            } catch {
                // ignore; fallback will be used
            }
        })()
        return () => {
            cancelled = true
        }
    }, [])

    useEffect(() => {
        localStorage.setItem('model', model)
    }, [model])

    useEffect(() => {
        localStorage.setItem('temperature', String(temperature))
    }, [temperature])

    const activeMessages = useMemo(() => (activeChatId ? messages[activeChatId] ?? [] : []), [messages, activeChatId])

    const ensureChat = () => {
        if (activeChatId) return activeChatId
        const id = crypto.randomUUID()
        const newChat: ChatItem = {id, title: 'Новый чат', updatedAt: Date.now()}
        setChats((c) => [newChat, ...c])
        setActiveChatId(id)
        setMessages((m) => ({...m, [id]: []}))
        return id
    }

    const handleNewChat = () => {
        const id = crypto.randomUUID()
        const item: ChatItem = {id, title: 'Новый чат', updatedAt: Date.now()}
        setChats((c) => [item, ...c])
        setActiveChatId(id)
        setMessages((m) => ({...m, [id]: []}))
    }

    const handleSend = async (text: string) => {
        const id = ensureChat()
        const userMsg: Message = {id: crypto.randomUUID(), role: 'user', content: text}
        setMessages((m) => ({...m, [id]: [...(m[id] ?? []), userMsg]}))
        setChats((c) => c.map((x) => (x.id === id ? {
            ...x,
            title: text.slice(0, 32) || x.title,
            updatedAt: Date.now()
        } : x)))

        if (mode === 'image') {
            setLoading(true)
            try {
                const url = await createImage(text)
                const md = `![generated image](${url})\n\nОписание: ${text}`
                const am: Message = {id: crypto.randomUUID(), role: 'assistant', content: md}
                setMessages((m) => ({...m, [id]: [...(m[id] ?? []), am]}))
            } catch (e: unknown) {
                const msg = e instanceof Error ? e.message : String(e)
                const am: Message = {
                    id: crypto.randomUUID(),
                    role: 'assistant',
                    content: `Ошибка генерации изображения: ${msg}`
                }
                setMessages((m) => ({...m, [id]: [...(m[id] ?? []), am]}))
            } finally {
                setLoading(false)
            }
            return
        }

        // Chat/Agent streaming
        setLoading(true)
        abortRef.current?.abort()
        const ac = new AbortController()
        abortRef.current = ac
        const sys: Message | undefined = mode === 'agent' ? {
            id: 'sys',
            role: 'system',
            content: 'Вы — полезный AI‑агент. Можете предлагать пошаговые действия.'
        } : undefined
        const base = sys ? [sys] : []

        try {
            const reader = await streamChatCompletion([...base, ...((messages[id] ?? []).filter((m) => m.role !== 'system')), userMsg].map((m) => ({
                role: m.role,
                content: m.content
            })), { model, temperature }, ac.signal)
            const assistantId = crypto.randomUUID()
            const am: Message = {id: assistantId, role: 'assistant', content: ''}
            setMessages((m) => ({...m, [id]: [...(m[id] ?? []), am]}))

            while (true) {
                const {done, value} = await reader.read()
                if (done) break
                if (value) {
                    setMessages((m) => ({
                        ...m,
                        [id]: (m[id] ?? []).map((msg) => (msg.id === assistantId ? {
                            ...msg,
                            content: msg.content + value
                        } : msg)),
                    }))
                }
            }
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : String(e)
            const am: Message = {id: crypto.randomUUID(), role: 'assistant', content: `Ошибка: ${msg}`}
            setMessages((m) => ({...m, [id]: [...(m[id] ?? []), am]}))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={styles.app}>
            <Sidebar
                chats={chats}
                activeChatId={activeChatId}
                onSelectChat={setActiveChatId}
                onNewChat={handleNewChat}
                onOpenSettings={() => alert('Откроются глобальные настройки (to‑do)')}
            />
            <main className={styles.main}>
                <TopBar onOpenProfile={() => alert('Профиль пользователя (to‑do)')}
                        onOpenSettings={() => alert('Настройки (to‑do)')}/>
                <ChatView messages={activeMessages}/>
                <PromptBar mode={mode} onModeChange={setMode} onSend={handleSend} disabled={loading} models={models} model={model} onModelChange={setModel} temperature={temperature} onTemperatureChange={setTemperature}/>
            </main>
        </div>
    )
}

export default App
