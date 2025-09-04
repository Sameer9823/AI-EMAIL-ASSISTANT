import type React from "react"
import type { Metadata } from "next"
import { Inter, Fira_Mono } from "next/font/google"
import "./globals.css"

// Replace Geist with Inter (for sans) and Fira Mono (for mono)
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
})



export const metadata: Metadata = {
  title: "AI Email Assistant - Professional Communication Management",
  description:
    "Advanced AI-powered email management system with intelligent categorization, priority handling, and automated responses.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable}  dark`}>
      <body className="antialiased bg-black text-white">{children}</body>
    </html>
  )
}
