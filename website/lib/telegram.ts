// Telegram notification service
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || ''
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || ''

interface TelegramMessage {
    chat_id: string
    text: string
    parse_mode?: string
}

export async function sendTelegramNotification(message: string): Promise<boolean> {
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
        console.log('Telegram credentials not configured')
        return false
    }

    try {
        const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`

        const payload: TelegramMessage = {
            chat_id: TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: 'HTML',
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        })

        if (!response.ok) {
            const error = await response.text()
            console.error('Telegram API error:', error)
            return false
        }

        return true
    } catch (error) {
        console.error('Failed to send Telegram notification:', error)
        return false
    }
}

export function formatSensorDataMessage(
    current: number,
    status: string,
    timestamp: Date
): string {
    const statusEmoji = {
        NORMAL: '✅',
        WARNING: '⚠️',
        DANGER: '🚨',
    }[status] || '❓'

    const timeStr = timestamp.toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    })

    return `${statusEmoji} <b>Sensor Data Received</b>

📊 <b>Arus:</b> ${current.toFixed(3)} A
📍 <b>Status:</b> ${status}
🕐 <b>Waktu:</b> ${timeStr}`
}

export function formatConnectionMessage(isOnline: boolean, lastSeen?: Date): string {
    if (isOnline) {
        return `🟢 <b>Sensor ONLINE</b>

Sensor terdeteksi kembali terhubung.`
    } else {
        const timeStr = lastSeen
            ? lastSeen.toLocaleString('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            })
            : 'Unknown'

        return `🔴 <b>Sensor OFFLINE</b>

Sensor tidak mengirim data.
📍 <b>Terakhir online:</b> ${timeStr}`
    }
}

export function formatAlertMessage(current: number, status: string): string {
    if (status === 'DANGER') {
        return `🚨🚨🚨 <b>BAHAYA! KEBOCORAN ARUS TINGGI!</b> 🚨🚨🚨

📊 <b>Arus bocor:</b> ${current.toFixed(3)} A
⚡ <b>Status:</b> DANGER

Segera periksa instalasi listrik!`
    } else if (status === 'WARNING') {
        return `⚠️ <b>PERINGATAN: Arus Bocor Terdeteksi</b>

📊 <b>Arus bocor:</b> ${current.toFixed(3)} A
⚡ <b>Status:</b> WARNING

Harap periksa kondisi instalasi.`
    }

    return ''
}
