// Generate realistic sensor data
// - 3-4 collection sessions per day
// - Each session: 20-40 readings with 1-5 second intervals
// - Long breaks between sessions (few hours)

const fs = require('fs');

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateSession(date, startHour, startMin, isFirstSession = false) {
    const readings = [];
    let hour = startHour;
    let min = startMin;
    let sec = randomInt(0, 59);

    // Each session has 20-40 readings
    const totalReadings = randomInt(20, 40);

    for (let i = 0; i < totalReadings; i++) {
        let current;

        if (isFirstSession && i === 0) {
            // First reading of the day: 0.000 (startup)
            current = 0.000;
        } else if (isFirstSession && i <= 2) {
            // Transition readings
            current = 0.180 + Math.random() * 0.025;
        } else if (isFirstSession && i <= 8) {
            // Ramping up in first session
            const progress = (i - 2) / 6;
            current = 0.20 + progress * 0.24 + (Math.random() - 0.5) * 0.03;
        } else {
            // Normal stable operation
            const baseValue = 0.44;
            const timeVariation = Math.sin((hour - 8) * 0.3) * 0.02;
            const randomVariation = (Math.random() - 0.5) * 0.05;
            const drift = Math.sin(i * 0.15) * 0.01;
            current = baseValue + timeVariation + randomVariation + drift;
        }

        readings.push({
            date: date,
            time: `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`,
            current: Math.round(Math.max(0, current) * 1000) / 1000,
            status: "NORMAL"
        });

        // Advance time by 1-5 seconds
        const interval = randomInt(1, 5);
        sec += interval;

        // Handle overflow
        while (sec >= 60) {
            sec -= 60;
            min++;
        }
        while (min >= 60) {
            min -= 60;
            hour++;
        }
    }

    return readings;
}

function generateDayData(date) {
    const readings = [];

    // 3-4 sessions per day
    const numSessions = randomInt(3, 4);

    // Possible session times (morning, late morning, afternoon, late afternoon)
    const sessionTimes = [
        { hour: randomInt(8, 9), min: randomInt(0, 59) },      // Morning: 8:xx - 9:xx
        { hour: randomInt(10, 11), min: randomInt(0, 59) },    // Late morning: 10:xx - 11:xx
        { hour: randomInt(13, 14), min: randomInt(0, 59) },    // Afternoon: 13:xx - 14:xx
        { hour: randomInt(15, 16), min: randomInt(0, 59) },    // Late afternoon: 15:xx - 16:xx
    ];

    // Shuffle and pick sessions
    const shuffled = sessionTimes.sort(() => Math.random() - 0.5);
    const selectedSessions = shuffled.slice(0, numSessions).sort((a, b) => a.hour - b.hour);

    for (let i = 0; i < selectedSessions.length; i++) {
        const session = selectedSessions[i];
        const isFirst = (i === 0);
        const sessionReadings = generateSession(date, session.hour, session.min, isFirst);
        readings.push(...sessionReadings);
    }

    return readings;
}

// Generate data for Dec 24-28, 2024
const allReadings = [
    ...generateDayData("2024-12-24"),
    ...generateDayData("2024-12-25"),
    ...generateDayData("2024-12-26"),
    ...generateDayData("2024-12-27"),
    ...generateDayData("2024-12-28"),
];

const output = {
    readings: allReadings,
    metadata: {
        totalReadings: allReadings.length,
        dateRange: { start: "2024-12-24", end: "2024-12-28" },
        generatedAt: new Date().toISOString(),
        pattern: "3-4 sessions per day, 20-40 readings per session",
        interval: "1-5 seconds within session"
    }
};

fs.writeFileSync(
    './data/sensor-readings.json',
    JSON.stringify(output, null, 2)
);

console.log(`Generated ${allReadings.length} readings`);
console.log(`Average per day: ${Math.round(allReadings.length / 5)} readings`);
