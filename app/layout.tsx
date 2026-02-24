import type { Metadata, Viewport } from 'next'
import { Inter, DM_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
})

export const viewport: Viewport = {
  themeColor: '#0d8a8a',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: {
    default: 'VisaPath - AI-Powered Visa Assistance for Southeast Asia',
    template: '%s | VisaPath',
  },
  description:
    'Get your Vietnam tourist visa with AI-powered eligibility checks, personalized document checklists, and step-by-step guidance. No agencies, no markups.',
  keywords: [
    'Vietnam visa',
    'tourist visa',
    'visa eligibility',
    'visa assistant',
    'Southeast Asia visa',
    'e-visa Vietnam',
    'visa on arrival',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'VisaPath',
    title: 'VisaPath - AI-Powered Visa Assistance',
    description:
      'Skip the agencies. Get your Southeast Asia visa with AI-powered guidance for a flat fee.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VisaPath - AI-Powered Visa Assistance',
    description:
      'Skip the agencies. Get your Southeast Asia visa with AI-powered guidance for a flat fee.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${dmSans.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
