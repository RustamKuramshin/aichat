import {useState} from 'react'
import styles from './PromptBar.module.css'
import {Image, SendHorizonal, Sparkles, Wand2} from 'lucide-react'

export type Mode = 'chat' | 'agent' | 'image'

type PromptBarProps = {
    mode: Mode
    onModeChange: (mode: Mode) => void
    onSend: (text: string) => void
    disabled?: boolean
    models?: string[]
    model?: string
    onModelChange?: (model: string) => void
    temperature?: number
    onTemperatureChange?: (t: number) => void
}

export function PromptBar({mode, onModeChange, onSend, disabled, models, model, onModelChange, temperature, onTemperatureChange}: PromptBarProps) {
    const [text, setText] = useState('')
    const [rightShiftDown, setRightShiftDown] = useState(false)

    const submit = () => {
        if (!text.trim() || disabled) return
        onSend(text)
        setText('')
    }

    const onKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
        if (e.nativeEvent.isComposing) return
        if (e.code === 'ShiftRight') {
            setRightShiftDown(true)
            return
        }
        if (e.key === 'Enter') {
            // Right Shift + Enter: insert newline (do not submit)
            if (rightShiftDown) return
            // Plain Enter (or with left Shift) -> submit
            e.preventDefault()
            submit()
        }
    }
    const onKeyUp: React.KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
        if (e.code === 'ShiftRight') setRightShiftDown(false)
    }

    return (
        <div className={styles.wrapper}>
            <div className={styles.inner}>
                <div className={styles.modes}>
                    <button
                        className={mode === 'chat' ? styles.modeActive : styles.mode}
                        onClick={() => onModeChange('chat')}
                        title="Обычный чат"
                    >
                        <Sparkles size={16}/>
                        <span>AI чат</span>
                    </button>
                    <button
                        className={mode === 'agent' ? styles.modeActive : styles.mode}
                        onClick={() => onModeChange('agent')}
                        title="Агентные действия"
                    >
                        <Wand2 size={16}/>
                        <span>Агент</span>
                    </button>
                    <button
                        className={mode === 'image' ? styles.modeActive : styles.mode}
                        onClick={() => onModeChange('image')}
                        title="Генерация изображений"
                    >
                        <Image size={16}/>
                        <span>Изображения</span>
                    </button>
                    {onModelChange && (
                        <select
                            value={model || ''}
                            onChange={(e) => onModelChange(e.target.value)}
                            disabled={disabled || !models?.length}
                            style={{marginLeft: 'auto', height: 32, borderRadius: 8, padding: '0 8px'}}
                            title="Выбор модели OpenAI"
                        >
                            {(models && models.length > 0 ? models : ['gpt-4o-mini']).map((m) => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    )}
                    {onTemperatureChange && (
                        <select
                            value={typeof temperature === 'number' ? temperature.toFixed(1) : '0.7'}
                            onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
                            disabled={disabled}
                            style={{marginLeft: 8, height: 32, borderRadius: 8, padding: '0 8px'}}
                            title="Температура (0–1)"
                        >
                            {Array.from({length: 11}).map((_, i) => {
                                const v = (i / 10).toFixed(1)
                                return (
                                    <option key={v} value={v}>{`Температура: ${v}`}</option>
                                )
                            })}
                        </select>
                    )}
                </div>
                <div className={styles.inputArea}>
          <textarea
              placeholder="Спросите что-нибудь..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              onKeyUp={onKeyUp}
              disabled={disabled}
              rows={5}
          />
                    <button className={styles.send} onClick={submit} disabled={disabled || !text.trim()}>
                        <SendHorizonal size={16}/>
                    </button>
                </div>
            </div>
        </div>
    )
}
