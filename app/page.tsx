"use client"

import { Suspense, useState } from "react"
import { EmailDashboard } from "@/components/email-dashboard"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { Sidebar } from "@/components/sidebar"

export default function HomePage() {
  const [activeView, setActiveView] = useState("dashboard")

  const renderMainContent = () => {
    switch (activeView) {
      case "analytics":
        return <AnalyticsDashboard />
      case "dashboard":
      case "emails":
      case "urgent":
      case "pending":
      case "sent":
      case "archived":
      default:
        return <EmailDashboard />
    }
  }

  return (
    <div className="flex h-screen bg-black">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />
      <main className="flex-1 overflow-hidden">
        <Suspense
          fallback={
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 animate-spin border-4 border-transparent border-t-white"></div>
                <p className="text-lg font-medium text-white">Loading AI Assistant...</p>
              </div>
            </div>
          }
        >
          {renderMainContent()}
        </Suspense>
      </main>
    </div>
  )
}
