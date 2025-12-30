import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🗑️  Clearing all sensor data...')

    const deleted = await prisma.sensorData.deleteMany({})
    console.log(`✅ Deleted ${deleted.count} records`)

    console.log('🎉 Database cleared successfully!')
}

main()
    .catch((e) => {
        console.error('❌ Error:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
