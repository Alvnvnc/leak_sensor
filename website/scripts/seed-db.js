require('dotenv').config()
const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Starting database seeding...')

    // Read the JSON file
    const jsonPath = path.join(__dirname, '../data/sensor-readings.json')
    const rawData = fs.readFileSync(jsonPath, 'utf-8')
    const seedData = JSON.parse(rawData)

    console.log(`📊 Found ${seedData.readings.length} readings to insert`)

    // Convert readings to database format
    const dataToInsert = seedData.readings.map((reading) => {
        // Parse date and time to create proper timestamp
        const [year, month, day] = reading.date.split('-').map(Number)
        const [hour, minute] = reading.time.split(':').map(Number)

        const dateObj = new Date(year, month - 1, day, hour, minute, 0, 0)
        const timestamp = BigInt(dateObj.getTime())

        return {
            current: reading.current,
            status: reading.status,
            timestamp: timestamp,
            createdAt: dateObj,
        }
    })

    // Insert in batches of 100
    const batchSize = 100
    let inserted = 0

    for (let i = 0; i < dataToInsert.length; i += batchSize) {
        const batch = dataToInsert.slice(i, i + batchSize)

        await prisma.sensorData.createMany({
            data: batch,
        })

        inserted += batch.length
        console.log(`✅ Inserted ${inserted}/${dataToInsert.length} readings`)
    }

    console.log('🎉 Seeding completed!')

    // Show summary
    const count = await prisma.sensorData.count()
    console.log(`📈 Total records in database: ${count}`)
}

main()
    .catch((e) => {
        console.error('❌ Error:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
