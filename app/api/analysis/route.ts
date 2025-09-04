import { NextResponse } from "next/server"
import { EmailService } from "@/lib/email-service"
import { AIAnalysisService } from "@/lib/ai-analysis"
import { AnalyticsService } from "@/lib/analytics"

export async function GET() {
  try {
    // Fetch and process emails
    const emails = await EmailService.fetchEmails()
    const supportEmails = EmailService.filterSupportEmails(emails)
    const processedEmails = supportEmails.map((email) => EmailService.processEmail(email))

    // Generate AI analysis for each email
    const analyses = processedEmails.map((email) => AIAnalysisService.analyzeEmail(email))

    // Generate analytics and insights
    const analytics = AnalyticsService.generateAnalytics(processedEmails, analyses)
    const insights = AnalyticsService.generateInsights(analytics)

    return NextResponse.json({
      success: true,
      emails: processedEmails,
      analyses,
      analytics,
      insights,
    })
  } catch (error) {
    console.error("Error generating analysis:", error)
    return NextResponse.json({ success: false, error: "Failed to generate analysis" }, { status: 500 })
  }
}
