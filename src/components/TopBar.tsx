import {Settings, User} from 'lucide-react'
import styles from './TopBar.module.css'

type TopBarProps = {
    onOpenProfile: () => void
    onOpenSettings: () => void
}

export function TopBar({onOpenProfile, onOpenSettings}: TopBarProps) {
    return (
        <header className={styles.topbar}>
            <div className={styles.brand}>
                <span className={styles.logoDot}/>
                <span className={styles.logoText}>AICraft</span>
            </div>
            <div className={styles.actions}>
                <button className={styles.iconBtn} title="Settings" onClick={onOpenSettings}>
                    <Settings size={18}/>
                </button>
                <button className={styles.profileBtn} onClick={onOpenProfile}>
                    <User size={18}/>
                    <span>Профиль</span>
                </button>
            </div>
        </header>
    )
}
