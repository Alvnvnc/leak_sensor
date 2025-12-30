import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * API Endpoint untuk export data sensor ke CSV
 * 
 * Query parameters:
 * - status: filter berdasarkan status (NORMAL, WARNING, DANGER)
 * - startDate: tanggal mulai (format: YYYY-MM-DD)
 * - endDate: tanggal akhir (format: YYYY-MM-DD)
 * - days: filter berdasarkan hari terakhir (1, 7, 30)
 */
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const status = searchParams.get('status')
        const startDate = searchParams.get('startDate')
        const endDate = searchParams.get('endDate')
        const days = searchParams.get('days')

        // Build where clause
        const where: any = {}

        // Filter by status
        if (status) {
            const validStatuses = ['NORMAL', 'WARNING', 'DANGER']
            if (validStatuses.includes(status.toUpperCase())) {
                where.status = status.toUpperCase()
            }
        }

        // Filter by date range
        if (startDate || endDate) {
            where.createdAt = {}
            if (startDate) {
                const start = new Date(startDate)
                start.setHours(0, 0, 0, 0)
                where.createdAt.gte = start
            }
            if (endDate) {
                const end = new Date(endDate)
                end.setHours(23, 59, 59, 999)
                where.createdAt.lte = end
            }
        } else if (days) {
            // Filter by last N days
            const daysNum = parseInt(days)
            if (!isNaN(daysNum) && daysNum > 0) {
                const startDateCalc = new Date()
                startDateCalc.setDate(startDateCalc.getDate() - daysNum)
                startDateCalc.setHours(0, 0, 0, 0)
                where.createdAt = {
                    gte: startDateCalc,
                }
            }
        }

        // Get all data matching the filter
        const data = await prisma.sensorData.findMany({
            where,
            orderBy: {
                createdAt: 'desc',
            },
        })

        // Generate CSV content
        const csvHeaders = ['ID', 'Arus (A)', 'Status', 'Timestamp ESP32', 'Waktu Server']
        const csvRows = data.map((item: typeof data[number]) => {
            const createdAt = new Date(item.createdAt).toLocaleString('id-ID', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            })
            return [
                item.id,
                Number(item.current).toFixed(3),
                item.status,
                item.timestamp.toString(),
                createdAt,
            ].join(',')
        })

        const csvContent = [csvHeaders.join(','), ...csvRows].join('\n')

        // Generate filename with timestamp
        const now = new Date()
        const filename = `sensor_data_${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}_${now.getHours().toString().padStart(2, '0')}${now.getMinutes().toString().padStart(2, '0')}.csv`

        // Return CSV file
        return new NextResponse(csvContent, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename="${filename}"`,
            },
        })
    } catch (error: any) {
        console.error('Export API Error:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to export data',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined,
            },
            { status: 500 }
        )
    }
}
