"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Bot,
  Send,
  Edit3,
  Copy,
  Sparkles,
  Clock,
  User,
  MessageSquare,
  CheckCircle,
  Wand2,
  Save,
  BookTemplate as Template,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Email } from "@/lib/email-service"
import type { ResponseSuggestion, AIAnalysis } from "@/lib/ai-analysis"

interface ResponseTemplate {
  id: string
  name: string
  category: string
  content: string
  tone: "professional" | "friendly" | "apologetic" | "technical"
  useCase: string
}

const responseTemplates: ResponseTemplate[] = [
  {
    id: "1",
    name: "Account Access Issue",
    category: "Support",
    content: `Hi {customerName},

Thank you for reaching out about the account access issue. I understand how frustrating this can be.

I've reviewed your account and will help you resolve this immediately. Please try the following steps:

1. Clear your browser cache and cookies
2. Try logging in using an incognito/private window
3. Ensure you're using the correct email address

If these steps don't work, I'll reset your password and send you new login credentials within the next 30 minutes.

Best regards,
{agentName}
Support Team`,
    tone: "professional",
    useCase: "Account login and access problems",
  },
  {
    id: "2",
    name: "Payment Issue Resolution",
    category: "Billing",
    content: `Hello {customerName},

I sincerely apologize for the payment processing issue you've experienced. I understand this is causing inconvenience and I'm here to resolve it quickly.

I've immediately escalated your case to our billing team and they will:
- Review your payment method within 1 hour
- Process any failed transactions
- Ensure your service remains uninterrupted

You'll receive a confirmation email once everything is resolved. If you have any questions, please don't hesitate to reach out.

Best regards,
{agentName}
Billing Support Team`,
    tone: "apologetic",
    useCase: "Payment and billing related issues",
  },
  {
    id: "3",
    name: "Technical Integration Help",
    category: "Technical",
    content: `Hi {customerName},

Thanks for your question about API integration. I'd be happy to help you get this set up correctly.

Based on your requirements, here's what I recommend:

1. Use our REST API v2.0 for better performance
2. Implement OAuth 2.0 for secure authentication
3. Start with our sandbox environment for testing

I'm attaching our comprehensive integration guide and sample code. Our technical team is also available for a 30-minute consultation call if needed.

Let me know if you need any clarification!

Best regards,
{agentName}
Technical Support Team`,
    tone: "technical",
    useCase: "API and technical integration support",
  },
]

interface ResponseGeneratorProps {
  email: Email
  analysis?: AIAnalysis
  suggestions: ResponseSuggestion[]
  onClose: () => void
  onSend: (response: string, metadata: any) => void
}

export function ResponseGenerator({ email, analysis, suggestions, onClose, onSend }: ResponseGeneratorProps) {
  const [selectedSuggestion, setSelectedSuggestion] = useState<ResponseSuggestion | null>(null)
  const [customResponse, setCustomResponse] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<ResponseTemplate | null>(null)
  const [responseMetadata, setResponseMetadata] = useState({
    tone: "professional" as const,
    priority: "normal" as const,
    followUpRequired: false,
    estimatedSatisfaction: 85,
  })

  useEffect(() => {
    if (suggestions.length > 0) {
      setSelectedSuggestion(suggestions[0])
      setCustomResponse(suggestions[0].content)
      setResponseMetadata((prev) => ({
        ...prev,
        tone: suggestions[0].tone,
        estimatedSatisfaction: suggestions[0].estimatedSatisfaction,
      }))
    }
  }, [suggestions])

  const handleTemplateSelect = (template: ResponseTemplate) => {
    setSelectedTemplate(template)
    const personalizedContent = template.content
      .replace("{customerName}", analysis?.extractedInfo.customerName || "there")
      .replace("{agentName}", "Sarah")
    setCustomResponse(personalizedContent)
    setResponseMetadata((prev) => ({
      ...prev,
      tone: template.tone,
    }))
    setIsEditing(true)
  }

  const handleSuggestionSelect = (suggestion: ResponseSuggestion) => {
    setSelectedSuggestion(suggestion)
    setCustomResponse(suggestion.content)
    setResponseMetadata((prev) => ({
      ...prev,
      tone: suggestion.tone,
      estimatedSatisfaction: suggestion.estimatedSatisfaction,
    }))
    setIsEditing(false)
  }

  const handleSendResponse = () => {
    onSend(customResponse, {
      ...responseMetadata,
      originalEmail: email.id,
      aiSuggestionUsed: selectedSuggestion?.type,
      templateUsed: selectedTemplate?.id,
      responseLength: customResponse.length,
      generatedAt: new Date().toISOString(),
    })
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="glass-effect border-border/30 max-w-6xl w-full max-h-[90vh] overflow-hidden">
        <CardHeader className="border-b border-border/30">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Bot className="w-6 h-6 text-purple-400" />
                AI Response Generator
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Responding to: <span className="font-medium">{email.subject}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-xs">
                {email.priority} priority
              </Badge>
              {analysis && (
                <Badge variant="outline" className="text-xs border-purple-500/30">
                  AI Confidence: {analysis.confidence}%
                </Badge>
              )}
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        </CardHeader>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Left Panel - Email Context & Analysis */}
          <div className="w-1/3 border-r border-border/30 p-6 overflow-auto">
            <div className="space-y-6">
              {/* Original Email */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Original Email
                </h3>
                <Card className="glass-effect border-border/20">
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-3 h-3" />
                        <span className="font-medium">{email.from}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(email.timestamp).toLocaleString()}</span>
                      </div>
                      <div className="pt-2">
                        <p className="text-sm font-medium mb-2">{email.subject}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">{email.body}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* AI Analysis */}
              {analysis && (
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    AI Analysis
                  </h3>
                  <Card className="glass-effect border-border/20">
                    <CardContent className="p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-muted-foreground">Urgency Score:</span>
                          <div className="font-medium">{analysis.urgencyScore}/100</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Complexity:</span>
                          <div className="font-medium capitalize">{analysis.complexityLevel}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Customer Type:</span>
                          <div className="font-medium capitalize">{analysis.customerType}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Response ETA:</span>
                          <div className="font-medium">{analysis.estimatedResponseTime}</div>
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-sm">Key Topics:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {analysis.keyTopics.map((topic, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      {analysis.extractedInfo.customerName && (
                        <div>
                          <span className="text-muted-foreground text-sm">Customer Name:</span>
                          <div className="font-medium">{analysis.extractedInfo.customerName}</div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Response Templates */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Template className="w-4 h-4" />
                  Quick Templates
                </h3>
                <div className="space-y-2">
                  {responseTemplates.map((template) => (
                    <Button
                      key={template.id}
                      variant="outline"
                      size="sm"
                      onClick={() => handleTemplateSelect(template)}
                      className="w-full justify-start text-left h-auto p-3 hover-glow"
                    >
                      <div>
                        <div className="font-medium text-sm">{template.name}</div>
                        <div className="text-xs text-muted-foreground">{template.useCase}</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Center Panel - Response Editor */}
          <div className="flex-1 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Edit3 className="w-4 h-4" />
                Response Editor
              </h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(customResponse)}
                  className="hover-glow"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
                <Button variant="outline" size="sm" className="hover-glow bg-transparent">
                  <Save className="w-4 h-4 mr-2" />
                  Save Draft
                </Button>
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <div className="mb-4 grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Tone</label>
                  <select
                    value={responseMetadata.tone}
                    onChange={(e) => setResponseMetadata((prev) => ({ ...prev, tone: e.target.value as any }))}
                    className="w-full px-3 py-2 rounded-lg glass-effect border border-border/30 text-sm bg-transparent"
                  >
                    <option value="professional">Professional</option>
                    <option value="friendly">Friendly</option>
                    <option value="apologetic">Apologetic</option>
                    <option value="technical">Technical</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Priority</label>
                  <select
                    value={responseMetadata.priority}
                    onChange={(e) => setResponseMetadata((prev) => ({ ...prev, priority: e.target.value as any }))}
                    className="w-full px-3 py-2 rounded-lg glass-effect border border-border/30 text-sm bg-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Est. Satisfaction</label>
                  <div className="px-3 py-2 rounded-lg glass-effect border border-border/30 text-sm">
                    {responseMetadata.estimatedSatisfaction}%
                  </div>
                </div>
              </div>

              <Textarea
                value={customResponse}
                onChange={(e) => setCustomResponse(e.target.value)}
                placeholder="Write your response here..."
                className="flex-1 min-h-[300px] glass-effect border-border/30 focus:border-purple-500/50 resize-none"
              />

              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>{customResponse.length} characters</span>
                  <span>•</span>
                  <span>~{Math.ceil(customResponse.length / 5)} words</span>
                  <span>•</span>
                  <span>Est. read time: {Math.ceil(customResponse.length / 200)}min</span>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="outline" className="hover-glow bg-transparent">
                    Preview
                  </Button>
                  <Button onClick={handleSendResponse} className="gradient-primary glow-primary hover-glow">
                    <Send className="w-4 h-4 mr-2" />
                    Send Response
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - AI Suggestions */}
          <div className="w-1/3 border-l border-border/30 p-6 overflow-auto">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-purple-400" />
              AI Suggestions
            </h3>

            <div className="space-y-4">
              {suggestions.map((suggestion, index) => (
                <Card
                  key={index}
                  className={cn(
                    "glass-effect border-border/20 cursor-pointer transition-all hover-glow",
                    selectedSuggestion === suggestion && "border-purple-500/50 glow-primary",
                  )}
                  onClick={() => handleSuggestionSelect(suggestion)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {suggestion.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {suggestion.tone}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CheckCircle className="w-3 h-3" />
                        {suggestion.confidence}%
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-4 leading-relaxed">{suggestion.content}</p>
                    <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                      <span>Est. satisfaction: {suggestion.estimatedSatisfaction}%</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleSuggestionSelect(suggestion)
                        }}
                        className="h-6 px-2 text-xs hover-glow"
                      >
                        Use This
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {suggestions.length === 0 && (
                <div className="text-center py-8">
                  <Bot className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No AI suggestions available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
