import { useState } from 'react'
import styles from './PromptBar.module.css'
import { Image, SendHorizonal, Sparkles, Wand2 } from 'lucide-react'

export type Mode = 'chat' | 'agent' | 'image'

type PromptBarProps = {
  mode: Mode
  onModeChange: (mode: Mode) => void
  onSend: (text: string) => void
  disabled?: boolean
}

export function PromptBar({ mode, onModeChange, onSend, disabled }: PromptBarProps) {
  const [text, setText] = useState('')

  const submit = () => {
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  const onKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.modes}>
        <button
          className={mode === 'chat' ? styles.modeActive : styles.mode}
          onClick={() => onModeChange('chat')}
          title="Обычный чат"
        >
          <Sparkles size={16} />
          <span>AI чат</span>
        </button>
        <button
          className={mode === 'agent' ? styles.modeActive : styles.mode}
          onClick={() => onModeChange('agent')}
          title="Агентные действия"
        >
          <Wand2 size={16} />
          <span>Агент</span>
        </button>
        <button
          className={mode === 'image' ? styles.modeActive : styles.mode}
          onClick={() => onModeChange('image')}
          title="Генерация изображений"
        >
          <Image size={16} />
          <span>Изображения</span>
        </button>
      </div>
      <div className={styles.inputArea}>
        <textarea
          placeholder="Напишите сообщение... (Cmd/Ctrl + Enter чтобы отправить)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={disabled}
          rows={1}
        />
        <button className={styles.send} onClick={submit} disabled={disabled || !text.trim()}>
          <SendHorizonal size={16} />
        </button>
      </div>
    </div>
  )
}
