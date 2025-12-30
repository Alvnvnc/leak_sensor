import { NextResponse } from 'next/server'
import { getSensorStatus, shouldNotifyOffline, getOfflineThresholdMs } from '@/lib/sensor-status'
import { sendTelegramNotification, formatConnectionMessage } from '@/lib/telegram'
import { prisma } from '@/lib/prisma'

/**
 * GET endpoint untuk mengecek status koneksi sensor
 * 
 * Response:
 * {
 *   isOnline: boolean,
 *   lastSeen: string (ISO date),
 *   offlineDuration: number | null (ms),
 *   lastReading: { current, status, createdAt } | null
 * }
 */
export async function GET() {
    try {
        const status = getSensorStatus()

        // Check if we should send offline notification
        if (shouldNotifyOffline()) {
            // Get last seen time from database as fallback
            const lastReading = await prisma.sensorData.findFirst({
                orderBy: { createdAt: 'desc' },
                select: { createdAt: true },
            })

            const lastSeen = lastReading?.createdAt || status.lastSeen

            await sendTelegramNotification(formatConnectionMessage(false, lastSeen))
        }

        // Get latest reading from database
        const lastReading = await prisma.sensorData.findFirst({
            orderBy: { createdAt: 'desc' },
            select: {
                current: true,
                status: true,
                createdAt: true,
            },
        })

        return NextResponse.json({
            success: true,
            isOnline: status.isOnline,
            lastSeen: status.lastSeen.toISOString(),
            offlineDuration: status.offlineDuration,
            offlineThreshold: getOfflineThresholdMs(),
            lastReading: lastReading
                ? {
                    current: Number(lastReading.current),
                    status: lastReading.status,
                    createdAt: lastReading.createdAt.toISOString(),
                }
                : null,
        })
    } catch (error: unknown) {
        console.error('Sensor status check error:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to check sensor status',
            },
            { status: 500 }
        )
    }
}
