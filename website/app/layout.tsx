import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Leak Sensor Monitoring',
  description: 'Real-time monitoring system for leak sensor data',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

