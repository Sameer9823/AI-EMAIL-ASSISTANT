import type { Email } from "./email-service"

export interface AIAnalysis {
  confidence: number
  keyTopics: string[]
  urgencyScore: number
  complexityLevel: "simple" | "moderate" | "complex"
  suggestedActions: string[]
  estimatedResponseTime: string
  customerType: "new" | "existing" | "vip"
  issueType: string
  extractedInfo: {
    customerName?: string
    accountId?: string
    orderNumber?: string
    productMentioned?: string
    errorCodes?: string[]
  }
}

export interface ResponseSuggestion {
  type: "template" | "personalized" | "escalation"
  content: string
  tone: "professional" | "friendly" | "apologetic" | "technical"
  confidence: number
  estimatedSatisfaction: number
}

export class AIAnalysisService {
  // Advanced email content analysis
  static analyzeEmail(email: Email): AIAnalysis {
    const content = `${email.subject} ${email.body}`.toLowerCase()

    // Extract key topics using keyword analysis
    const keyTopics = this.extractKeyTopics(content)

    // Calculate urgency score (0-100)
    const urgencyScore = this.calculateUrgencyScore(content)

    // Determine complexity level
    const complexityLevel = this.assessComplexity(content)

    // Generate suggested actions
    const suggestedActions = this.generateSuggestedActions(email, keyTopics)

    // Estimate response time based on complexity and urgency
    const estimatedResponseTime = this.estimateResponseTime(urgencyScore, complexityLevel)

    // Determine customer type
    const customerType = this.identifyCustomerType(email)

    // Extract structured information
    const extractedInfo = this.extractStructuredInfo(email.body)

    // Determine issue type
    const issueType = this.classifyIssueType(keyTopics, content)

    return {
      confidence: this.calculateConfidence(keyTopics, urgencyScore),
      keyTopics,
      urgencyScore,
      complexityLevel,
      suggestedActions,
      estimatedResponseTime,
      customerType,
      issueType,
      extractedInfo,
    }
  }

  // Extract key topics from email content
  private static extractKeyTopics(content: string): string[] {
    const topicKeywords = {
      "payment issues": ["payment", "billing", "charge", "refund", "invoice"],
      "technical problems": ["error", "bug", "crash", "not working", "broken"],
      "account access": ["login", "password", "access", "account", "locked"],
      "feature requests": ["feature", "request", "suggestion", "enhancement"],
      "integration help": ["api", "integration", "webhook", "documentation"],
      "performance issues": ["slow", "timeout", "performance", "loading"],
      "data concerns": ["data", "export", "import", "backup", "sync"],
      "security questions": ["security", "privacy", "breach", "unauthorized"],
    }

    const foundTopics: string[] = []

    for (const [topic, keywords] of Object.entries(topicKeywords)) {
      if (keywords.some((keyword) => content.includes(keyword))) {
        foundTopics.push(topic)
      }
    }

    return foundTopics.length > 0 ? foundTopics : ["general inquiry"]
  }

  // Calculate urgency score based on content analysis
  private static calculateUrgencyScore(content: string): number {
    let score = 30 // Base score

    const urgencyIndicators = {
      critical: 40,
      urgent: 35,
      emergency: 45,
      asap: 30,
      immediately: 35,
      down: 40,
      "not working": 25,
      broken: 25,
      "losing money": 35,
      "customers complaining": 30,
    }

    const timeIndicators = {
      hours: 20,
      days: 15,
      weeks: 10,
      minutes: 25,
    }

    // Check for urgency keywords
    for (const [keyword, points] of Object.entries(urgencyIndicators)) {
      if (content.includes(keyword)) {
        score += points
      }
    }

    // Check for time-sensitive language
    for (const [keyword, points] of Object.entries(timeIndicators)) {
      if (content.includes(keyword)) {
        score += points
      }
    }

    return Math.min(score, 100)
  }

  // Assess complexity level of the issue
  private static assessComplexity(content: string): "simple" | "moderate" | "complex" {
    const complexityIndicators = {
      simple: ["password", "login", "how to", "where is", "simple question"],
      moderate: ["integration", "setup", "configuration", "billing issue"],
      complex: ["api", "webhook", "custom", "enterprise", "multiple systems", "data migration"],
    }

    let simpleScore = 0
    let moderateScore = 0
    let complexScore = 0

    for (const indicator of complexityIndicators.simple) {
      if (content.includes(indicator)) simpleScore++
    }
    for (const indicator of complexityIndicators.moderate) {
      if (content.includes(indicator)) moderateScore++
    }
    for (const indicator of complexityIndicators.complex) {
      if (content.includes(indicator)) complexScore++
    }

    if (complexScore > 0) return "complex"
    if (moderateScore > 0) return "moderate"
    return "simple"
  }

  // Generate suggested actions based on analysis
  private static generateSuggestedActions(email: Email, keyTopics: string[]): string[] {
    const actions: string[] = []

    if (keyTopics.includes("payment issues")) {
      actions.push("Check payment processor status", "Review customer billing history")
    }
    if (keyTopics.includes("technical problems")) {
      actions.push("Escalate to technical team", "Request error logs")
    }
    if (keyTopics.includes("account access")) {
      actions.push("Verify customer identity", "Reset account credentials")
    }
    if (keyTopics.includes("feature requests")) {
      actions.push("Forward to product team", "Add to feature backlog")
    }

    if (email.priority === "high") {
      actions.unshift("Prioritize response", "Notify team lead")
    }

    return actions.length > 0 ? actions : ["Send acknowledgment", "Gather more information"]
  }

  // Estimate response time based on urgency and complexity
  private static estimateResponseTime(urgencyScore: number, complexity: string): string {
    if (urgencyScore > 80) return "< 1 hour"
    if (urgencyScore > 60) return "2-4 hours"
    if (complexity === "complex") return "1-2 days"
    if (complexity === "moderate") return "4-8 hours"
    return "Same day"
  }

  // Identify customer type based on email patterns
  private static identifyCustomerType(email: Email): "new" | "existing" | "vip" {
    const content = email.body.toLowerCase()

    if (content.includes("enterprise") || content.includes("business plan")) return "vip"
    if (content.includes("new user") || content.includes("just signed up")) return "new"
    return "existing"
  }

  // Extract structured information from email content
  private static extractStructuredInfo(body: string): AIAnalysis["extractedInfo"] {
    const info: AIAnalysis["extractedInfo"] = {}

    // Extract customer name (simple pattern matching)
    const nameMatch = body.match(/my name is ([a-zA-Z\s]+)/i)
    if (nameMatch) info.customerName = nameMatch[1].trim()

    // Extract account ID
    const accountMatch = body.match(/account[:\s]+([a-zA-Z0-9-]+)/i)
    if (accountMatch) info.accountId = accountMatch[1]

    // Extract order number
    const orderMatch = body.match(/order[:\s#]+([a-zA-Z0-9-]+)/i)
    if (orderMatch) info.orderNumber = orderMatch[1]

    // Extract error codes
    const errorMatches = body.match(/error[:\s]+([0-9]+)/gi)
    if (errorMatches) {
      info.errorCodes = errorMatches.map((match) => match.replace(/error[:\s]+/i, ""))
    }

    return info
  }

  // Classify the type of issue
  private static classifyIssueType(keyTopics: string[], content: string): string {
    if (keyTopics.includes("payment issues")) return "Billing & Payments"
    if (keyTopics.includes("technical problems")) return "Technical Support"
    if (keyTopics.includes("account access")) return "Account Management"
    if (keyTopics.includes("feature requests")) return "Product Feedback"
    if (keyTopics.includes("integration help")) return "Developer Support"
    return "General Inquiry"
  }

  // Calculate overall confidence score
  private static calculateConfidence(keyTopics: string[], urgencyScore: number): number {
    let confidence = 70 // Base confidence

    // Higher confidence with more specific topics
    if (keyTopics.length > 1) confidence += 15
    if (keyTopics.includes("payment issues") || keyTopics.includes("technical problems")) {
      confidence += 10
    }

    // Adjust based on urgency clarity
    if (urgencyScore > 80 || urgencyScore < 40) confidence += 10

    return Math.min(confidence, 95)
  }

  // Generate response suggestions
  static generateResponseSuggestions(email: Email, analysis: AIAnalysis): ResponseSuggestion[] {
    const suggestions: ResponseSuggestion[] = []

    // Template response for common issues
    if (analysis.keyTopics.includes("payment issues")) {
      suggestions.push({
        type: "template",
        content: `Hi ${analysis.extractedInfo.customerName || "there"},\n\nI understand you're experiencing payment issues. I'll help you resolve this right away. Let me check your account and get back to you within the next hour.\n\nBest regards,\nSupport Team`,
        tone: "professional",
        confidence: 85,
        estimatedSatisfaction: 80,
      })
    }

    // Personalized response for complex issues
    if (analysis.complexityLevel === "complex") {
      suggestions.push({
        type: "personalized",
        content: `Hello,\n\nThank you for reaching out about ${analysis.issueType.toLowerCase()}. This appears to be a complex issue that requires specialized attention. I'm connecting you with our technical team who will provide detailed assistance.\n\nExpected response time: ${analysis.estimatedResponseTime}\n\nBest regards,\nSupport Team`,
        tone: "technical",
        confidence: 75,
        estimatedSatisfaction: 85,
      })
    }

    // Escalation for high urgency
    if (analysis.urgencyScore > 80) {
      suggestions.push({
        type: "escalation",
        content: `URGENT: This issue requires immediate attention. Customer is experiencing ${analysis.keyTopics.join(", ")}. Escalating to senior support team.\n\nCustomer: ${email.from}\nIssue: ${analysis.issueType}\nUrgency Score: ${analysis.urgencyScore}`,
        tone: "professional",
        confidence: 90,
        estimatedSatisfaction: 90,
      })
    }

    return suggestions
  }
}
