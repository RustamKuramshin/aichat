import {useEffect, useRef} from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import styles from './ChatView.module.css'
import {Bot, User as UserIcon} from 'lucide-react'

export type Message = {
    id: string
    role: 'user' | 'assistant' | 'system'
    content: string
}

type ChatViewProps = {
    messages: Message[]
}

export function ChatView({messages}: ChatViewProps) {
    const endRef = useRef<HTMLDivElement>(null)
    useEffect(() => {
        endRef.current?.scrollIntoView({behavior: 'smooth'})
    }, [messages.length])

    return (
        <div className={styles.container}>
            {messages.length === 0 && (
                <div className={styles.hero}>Начните диалог. Я помогу с анализом данных, генерацией идей и кода.</div>
            )}
            {messages.map((m) => (
                <div key={m.id} className={m.role === 'user' ? styles.userRow : styles.assistantRow}>
                    <div className={styles.avatar} aria-hidden>
                        {m.role === 'user' ? <UserIcon size={16}/> : <Bot size={16}/>}
                    </div>
                    <div className={styles.bubble}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]} className={styles.markdown}>
                            {m.content}
                        </ReactMarkdown>
                    </div>
                </div>
            ))}
            <div ref={endRef}/>
        </div>
    )
}
