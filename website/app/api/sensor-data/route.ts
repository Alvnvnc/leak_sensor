import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  sendTelegramNotification,
  formatSensorDataMessage,
  formatConnectionMessage,
  formatAlertMessage,
} from '@/lib/telegram'
import { updateSensorLastSeen, getSensorStatus } from '@/lib/sensor-status'

/**
 * API Endpoint untuk menerima data dari ESP32
 * 
 * Format JSON yang diterima:
 * {
 *   "current": 0.0123,
 *   "status": "NORMAL",
 *   "timestamp": 12345678
 * }
 */

export async function POST(request: NextRequest) {
  try {
    // Baca JSON dari request body
    const body = await request.json()

    // Validasi data
    if (!body || typeof body.current === 'undefined' || !body.status) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid data format. Required: current (number), status (string)',
        },
        { status: 400 }
      )
    }

    // Extract dan validasi data
    const current = parseFloat(body.current)
    const status = String(body.status).toUpperCase()
    const timestamp = body.timestamp ? BigInt(body.timestamp) : BigInt(Date.now())

    // Validasi status
    const validStatuses = ['NORMAL', 'WARNING', 'DANGER']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
        },
        { status: 400 }
      )
    }

    // Validasi current (harus angka positif atau nol)
    if (isNaN(current) || current < 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid current value. Must be a positive number or zero.',
        },
        { status: 400 }
      )
    }

    // Simpan ke database
    const sensorData = await prisma.sensorData.create({
      data: {
        current: current,
        status: status,
        timestamp: timestamp,
      },
    })

    // Update sensor connection status
    const { wasOffline } = updateSensorLastSeen()

    // Send Telegram notifications (async, don't block response)
    const now = new Date()

    // 1. Notify if sensor came back online
    if (wasOffline) {
      sendTelegramNotification(formatConnectionMessage(true))
        .catch(console.error)
    }

    // 2. Send alert for WARNING or DANGER status
    if (status === 'WARNING' || status === 'DANGER') {
      const alertMsg = formatAlertMessage(current, status)
      if (alertMsg) {
        sendTelegramNotification(alertMsg).catch(console.error)
      }
    }

    // Response sukses
    return NextResponse.json(
      {
        success: true,
        message: 'Data saved successfully',
        id: sensorData.id,
        sensorStatus: getSensorStatus(),
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('API Error:', error)

    // Handle database errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          error: 'Database constraint violation',
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    )
  }
}

/**
 * GET endpoint untuk mengambil data sensor dengan filter dan pagination
 * Query parameters:
 * - page: halaman (default: 1)
 * - limit: jumlah data per halaman (default: 20)
 * - status: filter berdasarkan status (NORMAL, WARNING, DANGER)
 * - date: filter berdasarkan tanggal (format: YYYY-MM-DD)
 * - startDate: filter mulai tanggal (format: YYYY-MM-DD)
 * - endDate: filter sampai tanggal (format: YYYY-MM-DD)
 * - days: filter berdasarkan hari terakhir (1, 7, 30)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status')
    const date = searchParams.get('date')
    const startDateParam = searchParams.get('startDate')
    const endDateParam = searchParams.get('endDate')
    const days = searchParams.get('days')

    // Validasi pagination
    const skip = (page - 1) * limit
    if (skip < 0 || limit < 1 || limit > 100) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid pagination parameters',
        },
        { status: 400 }
      )
    }

    // Build where clause
    const where: any = {}

    // Filter by status
    if (status) {
      const validStatuses = ['NORMAL', 'WARNING', 'DANGER']
      if (validStatuses.includes(status.toUpperCase())) {
        where.status = status.toUpperCase()
      }
    }

    // Filter by date range (startDate and endDate)
    if (startDateParam || endDateParam) {
      where.createdAt = {}
      if (startDateParam) {
        const startDate = new Date(startDateParam)
        startDate.setHours(0, 0, 0, 0)
        where.createdAt.gte = startDate
      }
      if (endDateParam) {
        const endDate = new Date(endDateParam)
        endDate.setHours(23, 59, 59, 999)
        where.createdAt.lte = endDate
      }
    } else if (date) {
      // Filter by specific date
      const startDate = new Date(date)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(date)
      endDate.setHours(23, 59, 59, 999)
      where.createdAt = {
        gte: startDate,
        lte: endDate,
      }
    } else if (days) {
      // Filter by last N days
      const daysNum = parseInt(days)
      if (!isNaN(daysNum) && daysNum > 0) {
        const startDate = new Date()
        startDate.setDate(startDate.getDate() - daysNum)
        startDate.setHours(0, 0, 0, 0)
        where.createdAt = {
          gte: startDate,
        }
      }
    }

    // Get total count
    const total = await prisma.sensorData.count({ where })

    // Get data
    const data = await prisma.sensorData.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    })

    // Get latest status
    const latestData = await prisma.sensorData.findFirst({
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        status: true,
        current: true,
        createdAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: data.map((item: typeof data[number]) => ({
        id: item.id,
        current: Number(item.current),
        status: item.status,
        timestamp: Number(item.timestamp),
        createdAt: item.createdAt.toISOString(),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      latestStatus: latestData
        ? {
          status: latestData.status,
          current: Number(latestData.current),
          createdAt: latestData.createdAt.toISOString(),
        }
        : null,
    })
  } catch (error: any) {
    console.error('GET API Error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    )
  }
}
