import {Plus, Search, Settings} from 'lucide-react'
import styles from './Sidebar.module.css'
import {cn} from '../utils/cn'
import {useState} from 'react'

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
    models?: string[]
    model?: string
    onModelChange?: (model: string) => void
    temperature?: number
    onTemperatureChange?: (t: number) => void
}

export function Sidebar({chats, activeChatId, onSelectChat, onNewChat, models, model, onModelChange, temperature, onTemperatureChange}: SidebarProps) {
    const [settingsOpen, setSettingsOpen] = useState(false)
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
                <button className={styles.settings} onClick={() => setSettingsOpen((v) => !v)}>
                    <Settings size={16}/>
                    <span>Настройки</span>
                </button>
                {settingsOpen && (
                    <div className={styles.settingsPanel}>
                        {onModelChange && (
                            <label className={styles.field} title="Выбор модели OpenAI">
                                <span className={styles.label}>Модель</span>
                                <select
                                    value={model || ''}
                                    onChange={(e) => onModelChange(e.target.value)}
                                    disabled={!models?.length}
                                >
                                    {(models && models.length > 0 ? models : ['gpt-4o-mini']).map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </label>
                        )}
                        {onTemperatureChange && (
                            <label className={styles.field} title="Температура (0–1)">
                                <span className={styles.label}>Температура</span>
                                <select
                                    value={typeof temperature === 'number' ? temperature.toFixed(1) : '0.7'}
                                    onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
                                >
                                    {Array.from({length: 11}).map((_, i) => {
                                        const v = (i / 10).toFixed(1)
                                        return (
                                            <option key={v} value={v}>{v}</option>
                                        )
                                    })}
                                </select>
                            </label>
                        )}
                    </div>
                )}
            </div>
        </aside>
    )
}
