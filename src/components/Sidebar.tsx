import {Plus, Search, Settings} from 'lucide-react'
import styles from './Sidebar.module.css'
import {cn} from '../utils/cn'

export type ChatItem = {
    id: string
    title: string
    updatedAt: number
}

type SidebarProps = {
    chats: ChatItem[]
    activeChatId?: string
    onSelectChat: (id: string) => void
    onNewChat: () => void
    onOpenSettings: () => void
}

export function Sidebar({chats, activeChatId, onSelectChat, onNewChat, onOpenSettings}: SidebarProps) {
    return (
        <aside className={styles.sidebar}>
            <div className={styles.header}>
                <div className={styles.searchBox}>
                    <Search size={16}/>
                    <input placeholder="Поиск чатов"/>
                </div>
                <button className={styles.newBtn} title="Новый чат" onClick={onNewChat}>
                    <Plus size={16}/>
                </button>
            </div>
            <nav className={styles.list}>
                {chats.length === 0 && (
                    <div className={styles.empty}>Пока нет чатов. Нажмите + чтобы создать.</div>
                )}
                {chats.map((c) => (
                    <button
                        key={c.id}
                        className={cn(styles.item, activeChatId === c.id && styles.itemActive)}
                        onClick={() => onSelectChat(c.id)}
                        title={c.title}
                    >
                        <div className={styles.itemTitle}>{c.title}</div>
                        <div className={styles.itemMeta}>{new Date(c.updatedAt).toLocaleDateString()}</div>
                    </button>
                ))}
            </nav>
            <div className={styles.bottom}>
                <button className={styles.settings} onClick={onOpenSettings}>
                    <Settings size={16}/>
                    <span>Настройки</span>
                </button>
            </div>
        </aside>
    )
}
