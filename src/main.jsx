import React from 'react'
import ReactDOM from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './index.css'
import { initDB } from './lib/offlineDb'

// Initialize IndexedDB on app start
initDB().then(() => {
    console.log('[App] IndexedDB initialized')
}).catch(err => {
    console.error('[App] Failed to initialize IndexedDB:', err)
})

// Register service worker with update handling
const updateSW = registerSW({
    onNeedRefresh() {
        // Show update prompt
        if (confirm('New version available! Reload to update?')) {
            updateSW(true)
        }
    },
    onOfflineReady() {
        console.log('[SW] App ready for offline use')
    },
    onRegistered(registration) {
        console.log('[SW] Service worker registered:', registration)

        // Check for updates periodically (every hour)
        if (registration) {
            setInterval(() => {
                registration.update()
            }, 60 * 60 * 1000)
        }
    },
    onRegisterError(error) {
        console.error('[SW] Service worker registration error:', error)
    }
})

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
)

