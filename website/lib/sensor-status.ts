// Sensor connection status manager
// Uses in-memory store (resets on server restart)
// For production, consider using Redis or database

interface SensorStatus {
    lastSeen: Date
    isOnline: boolean
    lastNotifiedOffline: boolean
}

// In-memory store for sensor status
let sensorStatus: SensorStatus = {
    lastSeen: new Date(0), // epoch - never seen
    isOnline: false,
    lastNotifiedOffline: false,
}

// Threshold in seconds (default 5 minutes)
const OFFLINE_THRESHOLD = parseInt(process.env.SENSOR_OFFLINE_THRESHOLD || '300', 10) * 1000

export function updateSensorLastSeen(): { wasOffline: boolean } {
    const wasOffline = !sensorStatus.isOnline

    sensorStatus.lastSeen = new Date()
    sensorStatus.isOnline = true
    sensorStatus.lastNotifiedOffline = false

    return { wasOffline }
}

export function getSensorStatus(): {
    isOnline: boolean
    lastSeen: Date
    offlineDuration: number | null
} {
    const now = new Date()
    const timeSinceLastSeen = now.getTime() - sensorStatus.lastSeen.getTime()

    // Check if sensor should be considered offline
    if (timeSinceLastSeen > OFFLINE_THRESHOLD && sensorStatus.isOnline) {
        sensorStatus.isOnline = false
    }

    return {
        isOnline: sensorStatus.isOnline,
        lastSeen: sensorStatus.lastSeen,
        offlineDuration: sensorStatus.isOnline ? null : timeSinceLastSeen,
    }
}

export function shouldNotifyOffline(): boolean {
    if (sensorStatus.isOnline) return false
    if (sensorStatus.lastNotifiedOffline) return false

    sensorStatus.lastNotifiedOffline = true
    return true
}

export function getOfflineThresholdMs(): number {
    return OFFLINE_THRESHOLD
}
