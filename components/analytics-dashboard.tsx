"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Users,
  MessageSquare,
  Target,
  Download,
  Calendar,
  BarChart3,
  PieChartIcon,
  Activity,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { EmailAnalytics } from "@/lib/analytics"

interface AnalyticsData {
  analytics: EmailAnalytics
  insights: string[]
  performanceMetrics: {
    responseTimeImprovement: number
    satisfactionTrend: number
    resolutionRateChange: number
    volumeChange: number
  }
  teamMetrics: {
    agentPerformance: Array<{
      name: string
      responsesHandled: number
      avgResponseTime: string
      satisfactionScore: number
      resolutionRate: number
    }>
  }
  timeSeriesData: Array<{
    date: string
    emails: number
    responses: number
    avgResponseTime: number
    satisfaction: number
  }>
}

const COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#ec4899"]

export function AnalyticsDashboard() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState("7d")
  const [selectedMetric, setSelectedMetric] = useState("volume")

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      // Mock analytics data - in real app, this would come from API
      const mockData: AnalyticsData = {
        analytics: {
          totalEmails: 156,
          unreadCount: 24,
          highPriorityCount: 8,
          averageResponseTime: "2.3 hours",
          categoryDistribution: {
            support: 45,
            billing: 32,
            technical: 28,
            general: 51,
          },
          sentimentDistribution: {
            positive: 67,
            neutral: 54,
            negative: 35,
          },
          urgencyTrends: Array.from({ length: 7 }, (_, i) => ({
            date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            urgency: Math.floor(Math.random() * 40) + 30,
          })),
          topIssues: [
            { issue: "Payment Processing", count: 23, trend: "up" as const },
            { issue: "Account Access", count: 18, trend: "down" as const },
            { issue: "API Integration", count: 15, trend: "stable" as const },
            { issue: "Feature Requests", count: 12, trend: "up" as const },
            { issue: "Bug Reports", count: 9, trend: "down" as const },
          ],
          customerSatisfaction: 87,
          resolutionRate: 94,
        },
        insights: [
          "Response times improved by 15% this week",
          "Customer satisfaction increased to 87% (+3% from last week)",
          "Technical issues are trending upward - consider additional training",
        ],
        performanceMetrics: {
          responseTimeImprovement: 15,
          satisfactionTrend: 3,
          resolutionRateChange: -2,
          volumeChange: 8,
        },
        teamMetrics: {
          agentPerformance: [
            {
              name: "Sarah Johnson",
              responsesHandled: 45,
              avgResponseTime: "1.8 hours",
              satisfactionScore: 92,
              resolutionRate: 96,
            },
            {
              name: "Mike Chen",
              responsesHandled: 38,
              avgResponseTime: "2.1 hours",
              satisfactionScore: 89,
              resolutionRate: 94,
            },
            {
              name: "Emily Davis",
              responsesHandled: 42,
              avgResponseTime: "2.4 hours",
              satisfactionScore: 85,
              resolutionRate: 91,
            },
            {
              name: "Alex Rodriguez",
              responsesHandled: 31,
              avgResponseTime: "3.2 hours",
              satisfactionScore: 83,
              resolutionRate: 89,
            },
          ],
        },
        timeSeriesData: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          emails: Math.floor(Math.random() * 50) + 20,
          responses: Math.floor(Math.random() * 45) + 15,
          avgResponseTime: Math.random() * 2 + 1,
          satisfaction: Math.floor(Math.random() * 20) + 80,
        })),
      }

      setAnalyticsData(mockData)
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange])

  if (loading || !analyticsData) {
    return (
      <div className="flex items-center justify-center h-full bg-black">
        <div className="flex items-center gap-3 text-gray-400">
          <BarChart3 className="w-6 h-6 animate-pulse" />
          <span className="text-lg">Loading analytics...</span>
        </div>
      </div>
    )
  }

  const { analytics, performanceMetrics, teamMetrics, timeSeriesData } = analyticsData

  return (
    <div className="flex flex-col h-full bg-black relative overflow-hidden">
      <div className="absolute inset-0 opacity-5 animated-gradient pointer-events-none"></div>

      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="flex-shrink-0 glass-effect border-b border-gray-800/50 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Analytics Dashboard
              </h1>
              <p className="text-gray-400 flex items-center gap-2 mt-1">
                <Activity className="w-4 h-4 text-purple-400" />
                Performance insights and metrics
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-3 py-2 rounded-lg glass-effect border border-gray-700/30 text-sm bg-transparent text-white"
              >
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
              <Button variant="outline" size="sm" className="hover-glow border-purple-500/30 bg-transparent">
                <Calendar className="w-4 h-4 mr-2" />
                Custom Range
              </Button>
              <Button size="sm" className="gradient-primary glow-primary hover-glow">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="glass-effect hover-glow border-gray-800/30 group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-400 mb-1">Email Volume</p>
                    <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">
                      {analytics.totalEmails}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <TrendingUp className="w-3 h-3 text-green-400" />
                      <span className="text-xs text-green-400">+{performanceMetrics.volumeChange}%</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center glow-primary">
                    <MessageSquare className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect hover-glow border-gray-800/30 group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-400 mb-1">Avg Response Time</p>
                    <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">
                      {analytics.averageResponseTime}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <TrendingDown className="w-3 h-3 text-green-400" />
                      <span className="text-xs text-green-400">-{performanceMetrics.responseTimeImprovement}%</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-xl gradient-secondary flex items-center justify-center glow-secondary">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect hover-glow border-gray-800/30 group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-400 mb-1">Customer Satisfaction</p>
                    <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">
                      {analytics.customerSatisfaction}%
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <TrendingUp className="w-3 h-3 text-green-400" />
                      <span className="text-xs text-green-400">+{performanceMetrics.satisfactionTrend}%</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center glow-accent">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect hover-glow border-gray-800/30 group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-400 mb-1">Resolution Rate</p>
                    <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">
                      {analytics.resolutionRate}%
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <TrendingDown className="w-3 h-3 text-red-400" />
                      <span className="text-xs text-red-400">{performanceMetrics.resolutionRateChange}%</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-xl from-red-500 to-pink-500 bg-gradient-to-r flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Charts Section */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Email Volume Trend */}
              <Card className="glass-effect border-gray-800/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-400" />
                    Email Volume Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={timeSeriesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                      <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(17, 24, 39, 0.8)",
                          border: "1px solid rgba(75, 85, 99, 0.3)",
                          borderRadius: "8px",
                          backdropFilter: "blur(12px)",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="emails"
                        stroke="#8b5cf6"
                        fill="url(#emailGradient)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="responses"
                        stroke="#06b6d4"
                        fill="url(#responseGradient)"
                        strokeWidth={2}
                      />
                      <defs>
                        <linearGradient id="emailGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="responseGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Category Distribution */}
              <Card className="glass-effect border-gray-800/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChartIcon className="w-5 h-5 text-purple-400" />
                    Category Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={Object.entries(analytics.categoryDistribution).map(([name, value]) => ({
                          name: name.charAt(0).toUpperCase() + name.slice(1),
                          value,
                        }))}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {Object.entries(analytics.categoryDistribution).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(17, 24, 39, 0.8)",
                          border: "1px solid rgba(75, 85, 99, 0.3)",
                          borderRadius: "8px",
                          backdropFilter: "blur(12px)",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Response Time Trend */}
              <Card className="glass-effect border-gray-800/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="w-5 h-5 text-cyan-400" />
                    Response Time
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={timeSeriesData.slice(-7)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                      <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} />
                      <YAxis stroke="#9ca3af" fontSize={10} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(17, 24, 39, 0.8)",
                          border: "1px solid rgba(75, 85, 99, 0.3)",
                          borderRadius: "8px",
                          backdropFilter: "blur(12px)",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="avgResponseTime"
                        stroke="#06b6d4"
                        strokeWidth={3}
                        dot={{ fill: "#06b6d4", strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Sentiment Analysis */}
              <Card className="glass-effect border-gray-800/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Zap className="w-5 h-5 text-yellow-400" />
                    Sentiment Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(analytics.sentimentDistribution).map(([sentiment, count]) => (
                      <div key={sentiment} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "w-3 h-3 rounded-full",
                              sentiment === "positive" && "bg-green-400",
                              sentiment === "neutral" && "bg-gray-400",
                              sentiment === "negative" && "bg-red-400",
                            )}
                          />
                          <span className="text-sm font-medium capitalize">{sentiment}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-400">{count}</span>
                          <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                sentiment === "positive" && "bg-green-400",
                                sentiment === "neutral" && "bg-gray-400",
                                sentiment === "negative" && "bg-red-400",
                              )}
                              style={{
                                width: `${(count / analytics.totalEmails) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Top Issues */}
              <Card className="glass-effect border-gray-800/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Target className="w-5 h-5 text-red-400" />
                    Top Issues
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.topIssues.map((issue, index) => (
                      <div
                        key={issue.issue}
                        className="flex items-center justify-between p-2 rounded-lg bg-gray-800/20"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-medium text-gray-400">#{index + 1}</span>
                          <span className="text-sm font-medium">{issue.issue}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-400">{issue.count}</span>
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-xs",
                              issue.trend === "up" && "text-red-400 border-red-500/30",
                              issue.trend === "down" && "text-green-400 border-green-500/30",
                              issue.trend === "stable" && "text-gray-400 border-gray-500/30",
                            )}
                          >
                            {issue.trend === "up" && <TrendingUp className="w-3 h-3 mr-1" />}
                            {issue.trend === "down" && <TrendingDown className="w-3 h-3 mr-1" />}
                            {issue.trend}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Team Performance */}
            <Card className="glass-effect border-gray-800/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-green-400" />
                  Team Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-800/30">
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Agent</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Responses</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Avg Time</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Satisfaction</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Resolution</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teamMetrics.agentPerformance.map((agent, index) => (
                        <tr key={agent.name} className="border-b border-gray-800/20">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-medium">
                                {agent.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </div>
                              <span className="font-medium">{agent.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm">{agent.responsesHandled}</td>
                          <td className="py-3 px-4 text-sm">{agent.avgResponseTime}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">{agent.satisfactionScore}%</span>
                              <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                                  style={{ width: `${agent.satisfactionScore}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-xs",
                                agent.resolutionRate >= 95 && "text-green-400 border-green-500/30",
                                agent.resolutionRate >= 90 &&
                                  agent.resolutionRate < 95 &&
                                  "text-yellow-400 border-yellow-500/30",
                                agent.resolutionRate < 90 && "text-red-400 border-red-500/30",
                              )}
                            >
                              {agent.resolutionRate}%
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
