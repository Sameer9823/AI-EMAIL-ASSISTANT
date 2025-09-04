"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ResponseGenerator } from "./response-generator"
import {
  Mail,
  Clock,
  AlertTriangle,
  Search,
  MoreHorizontal,
  Bot,
  Sparkles,
  Eye,
  MessageSquare,
  TrendingUp,
  Brain,
  Zap,
  RefreshCw,
  BarChart3,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useEmails } from "@/hooks/use-emails"
import type { Email } from "@/lib/email-service"
import type { AIAnalysis, ResponseSuggestion } from "@/lib/ai-analysis"
import type { EmailAnalytics } from "@/lib/analytics"

interface AnalysisData {
  emails: Email[]
  analyses: AIAnalysis[]
  analytics: EmailAnalytics
  insights: string[]
}

export function EmailDashboard() {
  const { emails, loading, error, refetch, updateEmailStatus } = useEmails()
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [responseSuggestions, setResponseSuggestions] = useState<ResponseSuggestion[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filterPriority, setFilterPriority] = useState<string>("all")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showResponseGenerator, setShowResponseGenerator] = useState(false)
  const [selectedEmailForResponse, setSelectedEmailForResponse] = useState<Email | null>(null)
  const [selectedAnalysis, setSelectedAnalysis] = useState<AIAnalysis | null>(null)

  const fetchAnalysis = async () => {
    setIsAnalyzing(true)
    try {
      const response = await fetch("/api/analysis")
      const data = await response.json()
      if (data.success) {
        setAnalysisData(data)
      }
    } catch (error) {
      console.error("Failed to fetch analysis:", error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const generateResponse = async (emailId: string) => {
    try {
      const response = await fetch("/api/responses/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailId }),
      })
      const data = await response.json()
      if (data.success) {
        setSelectedEmailForResponse(data.email)
        setSelectedAnalysis(data.analysis)
        setResponseSuggestions(data.suggestions)
        setShowResponseGenerator(true)
      }
    } catch (error) {
      console.error("Failed to generate response:", error)
    }
  }

  const handleSendResponse = async (responseContent: string, metadata: any) => {
    try {
      // Mock sending response - in real app, this would send the email
      console.log("Sending response:", { responseContent, metadata })

      // Update email status to responded
      if (selectedEmailForResponse) {
        await updateEmailStatus(selectedEmailForResponse.id, "responded")
      }

      setShowResponseGenerator(false)
      setSelectedEmailForResponse(null)
      setSelectedAnalysis(null)
      setResponseSuggestions([])

      // Refresh data
      refetch()
      fetchAnalysis()
    } catch (error) {
      console.error("Failed to send response:", error)
    }
  }

  useEffect(() => {
    if (emails.length > 0) {
      fetchAnalysis()
    }
  }, [emails])

  const filteredEmails = emails.filter((email) => {
    const matchesSearch =
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.body.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesPriority = filterPriority === "all" || email.priority === filterPriority

    return matchesSearch && matchesPriority
  })

  const stats = analysisData
    ? [
        {
          label: "Total Emails (24h)",
          value: analysisData.analytics.totalEmails.toString(),
          icon: Mail,
          color: "text-blue-400",
          gradient: "gradient-primary",
        },
        {
          label: "Pending Response",
          value: analysisData.analytics.unreadCount.toString(),
          icon: Clock,
          color: "text-amber-400",
          gradient: "gradient-secondary",
        },
        {
          label: "High Priority",
          value: analysisData.analytics.highPriorityCount.toString(),
          icon: AlertTriangle,
          color: "text-red-400",
          gradient: "from-red-500 to-pink-500",
        },
        {
          label: "Avg Response Time",
          value: analysisData.analytics.averageResponseTime,
          icon: TrendingUp,
          color: "text-green-400",
          gradient: "gradient-accent",
        },
      ]
    : [
        { label: "Loading...", value: "...", icon: Mail, color: "text-blue-400", gradient: "gradient-primary" },
        { label: "Loading...", value: "...", icon: Clock, color: "text-amber-400", gradient: "gradient-secondary" },
        {
          label: "Loading...",
          value: "...",
          icon: AlertTriangle,
          color: "text-red-400",
          gradient: "from-red-500 to-pink-500",
        },
        { label: "Loading...", value: "...", icon: TrendingUp, color: "text-green-400", gradient: "gradient-accent" },
      ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="w-6 h-6 animate-spin" />
          <span className="text-lg">Loading emails...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-lg text-muted-foreground mb-4">Failed to load emails</p>
          <Button onClick={refetch} className="gradient-primary">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-black relative overflow-hidden">
      <div className="absolute inset-0 opacity-5 animated-gradient pointer-events-none"></div>

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex-shrink-0 glass-effect border-b border-border/50 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Email Dashboard
              </h1>
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <Sparkles className="w-4 h-4 text-purple-400" />
                AI-powered support email management
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-3 py-2 rounded-lg glass-effect border border-border/30 text-sm bg-transparent text-foreground"
              >
                <option value="all">All Priority</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchAnalysis}
                disabled={isAnalyzing}
                className="hover-glow border-purple-500/30 hover:border-purple-500/50 bg-transparent"
              >
                {isAnalyzing ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Brain className="w-4 h-4 mr-2" />}
                {isAnalyzing ? "Analyzing..." : "AI Analysis"}
              </Button>
              <Button size="sm" className="gradient-primary glow-primary hover-glow">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map((stat, index) => (
              <Card key={stat.label} className="glass-effect hover-glow border-border/30 group">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                      <p className="text-3xl font-bold text-foreground group-hover:scale-105 transition-transform">
                        {stat.value}
                      </p>
                    </div>
                    <div
                      className={`w-12 h-12 rounded-xl ${stat.gradient} flex items-center justify-center glow-primary`}
                    >
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {analysisData?.insights && analysisData.insights.length > 0 && (
            <Card className="glass-effect border-border/30 mb-6">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  AI Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analysisData.insights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/20">
                      <Bot className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-muted-foreground">{insight}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search emails by sender, subject, or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 glass-effect border-border/30 focus:border-purple-500/50 focus:glow-primary text-lg"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-6">
            <div className="space-y-4">
              {filteredEmails.length === 0 ? (
                <div className="text-center py-12">
                  <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg text-muted-foreground">No emails found</p>
                  <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
                </div>
              ) : (
                filteredEmails.map((email, index) => {
                  const analysis = analysisData?.analyses.find((a, i) => analysisData.emails[i]?.id === email.id)

                  return (
                    <Card
                      key={email.id}
                      className="glass-effect hover-glow border-border/30 group transition-all duration-300 hover:scale-[1.02]"
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <CardTitle className="text-lg group-hover:text-blue-400 transition-colors">
                                {email.from}
                              </CardTitle>
                              <Badge
                                variant={email.priority === "high" ? "destructive" : "secondary"}
                                className={cn(
                                  "text-xs font-semibold",
                                  email.priority === "high" && "pulse-glow gradient-destructive",
                                )}
                              >
                                {email.priority}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={`text-xs font-medium ${
                                  email.sentiment === "positive"
                                    ? "text-green-400 border-green-500/30"
                                    : email.sentiment === "negative"
                                      ? "text-red-400 border-red-500/30"
                                      : "text-gray-400 border-gray-500/30"
                                }`}
                              >
                                {email.sentiment}
                              </Badge>
                              {analysis && (
                                <Badge variant="outline" className="text-xs font-medium border-purple-500/30">
                                  AI: {analysis.confidence}%
                                </Badge>
                              )}
                            </div>
                            <p className="font-semibold text-foreground mb-2 group-hover:text-purple-400 transition-colors">
                              {email.subject}
                            </p>
                            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{email.body}</p>
                            {analysis && (
                              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                                <Brain className="w-3 h-3" />
                                <span>Topics: {analysis.keyTopics.slice(0, 2).join(", ")}</span>
                                <span>•</span>
                                <span>Urgency: {analysis.urgencyScore}/100</span>
                                <span>•</span>
                                <span>ETA: {analysis.estimatedResponseTime}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-3 ml-6">
                            <span className="text-sm text-muted-foreground font-medium">
                              {new Date(email.timestamp).toLocaleTimeString()}
                            </span>
                            <Button variant="ghost" size="sm" className="hover-glow">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="text-xs font-medium border-purple-500/30">
                              {email.category}
                            </Badge>
                            <Badge
                              variant={email.status === "responded" ? "default" : "secondary"}
                              className={cn(
                                "text-xs font-medium",
                                email.status === "responded" && "gradient-accent text-white",
                              )}
                            >
                              {email.status}
                            </Badge>
                            {analysis && (
                              <Badge variant="outline" className="text-xs font-medium border-cyan-500/30">
                                {analysis.issueType}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedEmail(email)}
                              className="hover-glow border-cyan-500/30 hover:border-cyan-500/50 bg-transparent"
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => generateResponse(email.id)}
                              className="gradient-secondary glow-secondary hover-glow"
                            >
                              <MessageSquare className="w-4 h-4 mr-2" />
                              Generate Response
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {showResponseGenerator && selectedEmailForResponse && (
        <ResponseGenerator
          email={selectedEmailForResponse}
          analysis={selectedAnalysis || undefined}
          suggestions={responseSuggestions}
          onClose={() => {
            setShowResponseGenerator(false)
            setSelectedEmailForResponse(null)
            setSelectedAnalysis(null)
            setResponseSuggestions([])
          }}
          onSend={handleSendResponse}
        />
      )}
    </div>
  )
}
