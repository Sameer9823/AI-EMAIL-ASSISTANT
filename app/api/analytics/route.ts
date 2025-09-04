import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Mock comprehensive analytics data
    const analyticsData = {
      success: true,
      timeRange: "30d",
      summary: {
        totalEmails: 1247,
        totalResponses: 1189,
        averageResponseTime: "2.3 hours",
        customerSatisfaction: 87,
        resolutionRate: 94,
        activeAgents: 4,
      },
      trends: {
        emailVolume: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          emails: Math.floor(Math.random() * 50) + 20,
          responses: Math.floor(Math.random() * 45) + 15,
          avgResponseTime: Math.random() * 2 + 1,
          satisfaction: Math.floor(Math.random() * 20) + 80,
        })),
        categoryDistribution: {
          support: 45,
          billing: 32,
          technical: 28,
          general: 51,
        },
        sentimentAnalysis: {
          positive: 67,
          neutral: 54,
          negative: 35,
        },
      },
      performance: {
        responseTimeImprovement: 15,
        satisfactionTrend: 3,
        resolutionRateChange: -2,
        volumeChange: 8,
      },
      topIssues: [
        { issue: "Payment Processing", count: 23, trend: "up", severity: "high" },
        { issue: "Account Access", count: 18, trend: "down", severity: "medium" },
        { issue: "API Integration", count: 15, trend: "stable", severity: "low" },
        { issue: "Feature Requests", count: 12, trend: "up", severity: "low" },
        { issue: "Bug Reports", count: 9, trend: "down", severity: "high" },
      ],
      teamPerformance: [
        {
          agentId: "agent_1",
          name: "Sarah Johnson",
          responsesHandled: 45,
          avgResponseTime: "1.8 hours",
          satisfactionScore: 92,
          resolutionRate: 96,
          efficiency: 94,
        },
        {
          agentId: "agent_2",
          name: "Mike Chen",
          responsesHandled: 38,
          avgResponseTime: "2.1 hours",
          satisfactionScore: 89,
          resolutionRate: 94,
          efficiency: 91,
        },
        {
          agentId: "agent_3",
          name: "Emily Davis",
          responsesHandled: 42,
          avgResponseTime: "2.4 hours",
          satisfactionScore: 85,
          resolutionRate: 91,
          efficiency: 88,
        },
        {
          agentId: "agent_4",
          name: "Alex Rodriguez",
          responsesHandled: 31,
          avgResponseTime: "3.2 hours",
          satisfactionScore: 83,
          resolutionRate: 89,
          efficiency: 85,
        },
      ],
      insights: [
        "Response times improved by 15% this week compared to last week",
        "Customer satisfaction increased to 87% (+3% from last week)",
        "Technical issues are trending upward - consider additional training",
        "Payment processing issues require immediate attention",
        "Sarah Johnson is the top performer with 96% resolution rate",
      ],
    }

    return NextResponse.json(analyticsData)
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch analytics" }, { status: 500 })
  }
}
