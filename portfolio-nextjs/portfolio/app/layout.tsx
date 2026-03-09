import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Siva Sai Pavan — NetSuite Consultant',
  description: '2+ years of NetSuite implementation, SuiteScript customization, and enterprise integrations.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet" />
        {children}
      </body>
    </html>
  )
}
