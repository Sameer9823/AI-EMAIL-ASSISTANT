import type { Email } from "./email-service"
import type { AIAnalysis } from "./ai-analysis"

export interface EmailAnalytics {
  totalEmails: number
  unreadCount: number
  highPriorityCount: number
  averageResponseTime: string
  categoryDistribution: Record<string, number>
  sentimentDistribution: Record<string, number>
  urgencyTrends: Array<{ date: string; urgency: number }>
  topIssues: Array<{ issue: string; count: number; trend: "up" | "down" | "stable" }>
  customerSatisfaction: number
  resolutionRate: number
}

export class AnalyticsService {
  static generateAnalytics(emails: Email[], analyses: AIAnalysis[]): EmailAnalytics {
    const totalEmails = emails.length
    const unreadCount = emails.filter((e) => e.status === "unread").length
    const highPriorityCount = emails.filter((e) => e.priority === "high").length

    // Category distribution
    const categoryDistribution = emails.reduce(
      (acc, email) => {
        acc[email.category] = (acc[email.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    // Sentiment distribution
    const sentimentDistribution = emails.reduce(
      (acc, email) => {
        acc[email.sentiment] = (acc[email.sentiment] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    // Generate mock urgency trends (last 7 days)
    const urgencyTrends = Array.from({ length: 7 }, (_, i) => ({
      date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      urgency: Math.floor(Math.random() * 40) + 30, // Random urgency between 30-70
    }))

    // Top issues from AI analysis
    const issueTypes = analyses.map((a) => a.issueType)
    const issueCounts = issueTypes.reduce(
      (acc, issue) => {
        acc[issue] = (acc[issue] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const topIssues = Object.entries(issueCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([issue, count]) => ({
        issue,
        count,
        trend: Math.random() > 0.5 ? "up" : Math.random() > 0.5 ? "down" : ("stable" as const),
      }))

    return {
      totalEmails,
      unreadCount,
      highPriorityCount,
      averageResponseTime: "2.3 hours",
      categoryDistribution,
      sentimentDistribution,
      urgencyTrends,
      topIssues,
      customerSatisfaction: 87, // Mock satisfaction score
      resolutionRate: 94, // Mock resolution rate
    }
  }

  static generateInsights(analytics: EmailAnalytics): string[] {
    const insights: string[] = []

    // High priority insights
    if (analytics.highPriorityCount > analytics.totalEmails * 0.3) {
      insights.push("High volume of urgent emails detected - consider increasing support capacity")
    }

    // Sentiment insights
    const negativeRatio = (analytics.sentimentDistribution.negative || 0) / analytics.totalEmails
    if (negativeRatio > 0.4) {
      insights.push("Elevated negative sentiment - review recent product changes or service issues")
    }

    // Category insights
    const topCategory = Object.entries(analytics.categoryDistribution).sort(([, a], [, b]) => b - a)[0]
    if (topCategory && topCategory[1] > analytics.totalEmails * 0.4) {
      insights.push(`${topCategory[0]} issues are dominating support queue - consider targeted improvements`)
    }

    // Response time insights
    if (analytics.unreadCount > analytics.totalEmails * 0.5) {
      insights.push("Response backlog building up - prioritize high-urgency emails")
    }

    return insights
  }
}
