// Mock email service for demonstration
export interface Email {
  id: string
  from: string
  to: string
  subject: string
  body: string
  timestamp: Date
  priority: "high" | "medium" | "low"
  category: "support" | "billing" | "technical" | "general"
  status: "unread" | "read" | "responded"
  sentiment: "positive" | "neutral" | "negative"
  urgency_score?: number
  confidence_score?: number
  ai_analysis?: {
    key_points: string[]
    suggested_actions: string[]
    complexity_score: number
    estimated_resolution_time: string
  }
}

import { getEmailsCollection } from "./mongodb"
import { analyzeEmailWithGemini } from "./gemini-ai"
import { EmailRetrievalService } from "./email-providers"

// Real email data from CSV - will be seeded into MongoDB
const seedEmails = [
  {
    sender: "eve@startup.io",
    subject: "Help required with account verification",
    body: "Do you support integration with third-party APIs? Specifically, I'm looking for CRM integration options.",
    sent_date: "2025-08-19 00:58:09",
  },
  {
    sender: "diana@client.co",
    subject: "General query about subscription",
    body: "Hi team, I am unable to log into my account since yesterday. Could you please help me resolve this issue?",
    sent_date: "2025-08-25 00:58:09",
  },
  {
    sender: "eve@startup.io",
    subject: "Immediate support needed for billing error",
    body: "Hello, I wanted to understand the pricing tiers better. Could you share a detailed breakdown?",
    sent_date: "2025-08-20 12:58:09",
  },
  {
    sender: "alice@example.com",
    subject: "Urgent request: system access blocked",
    body: "Hi team, I am unable to log into my account since yesterday. Could you please help me resolve this issue?",
    sent_date: "2025-08-21 21:58:09",
  },
  {
    sender: "eve@startup.io",
    subject: "Question: integration with API",
    body: "Despite multiple attempts, I cannot reset my password. The reset link doesn't seem to work.",
    sent_date: "2025-08-20 04:58:09",
  },
  {
    sender: "alice@example.com",
    subject: "Critical help needed for downtime",
    body: "Hi team, I am unable to log into my account since yesterday. Could you please help me resolve this issue?",
    sent_date: "2025-08-18 08:58:09",
  },
  {
    sender: "diana@client.co",
    subject: "Help required with account verification",
    body: "There is a billing error where I was charged twice. This needs immediate correction.",
    sent_date: "2025-08-20 19:58:09",
  },
  {
    sender: "diana@client.co",
    subject: "Support needed for login issue",
    body: "I am facing issues with verifying my account. The verification email never arrived. Can you assist?",
    sent_date: "2025-08-23 06:58:09",
  },
  {
    sender: "alice@example.com",
    subject: "General query about subscription",
    body: "Our servers are down, and we need immediate support. This is highly critical.",
    sent_date: "2025-08-26 02:58:09",
  },
  {
    sender: "alice@example.com",
    subject: "Help required with account verification",
    body: "Do you support integration with third-party APIs? Specifically, I'm looking for CRM integration options.",
    sent_date: "2025-08-21 13:58:09",
  },
  {
    sender: "diana@client.co",
    subject: "Support needed for login issue",
    body: "Hi team, I am unable to log into my account since yesterday. Could you please help me resolve this issue?",
    sent_date: "2025-08-26 15:58:09",
  },
  {
    sender: "alice@example.com",
    subject: "Help required with account verification",
    body: "Do you support integration with third-party APIs? Specifically, I'm looking for CRM integration options.",
    sent_date: "2025-08-24 05:58:09",
  },
  {
    sender: "alice@example.com",
    subject: "Critical help needed for downtime",
    body: "Our servers are down, and we need immediate support. This is highly critical.",
    sent_date: "2025-08-21 19:58:09",
  },
  {
    sender: "alice@example.com",
    subject: "Immediate support needed for billing error",
    body: "Despite multiple attempts, I cannot reset my password. The reset link doesn't seem to work.",
    sent_date: "2025-08-19 07:58:09",
  },
  {
    sender: "charlie@partner.org",
    subject: "Help required with account verification",
    body: "This is urgent – our system is completely inaccessible, and this is affecting our operations.",
    sent_date: "2025-08-18 00:58:09",
  },
  {
    sender: "diana@client.co",
    subject: "Request for refund process clarification",
    body: "Could you clarify the steps involved in requesting a refund? I submitted one last week but have no update.",
    sent_date: "2025-08-22 17:58:09",
  },
  {
    sender: "eve@startup.io",
    subject: "Query about product pricing",
    body: "Our servers are down, and we need immediate support. This is highly critical.",
    sent_date: "2025-08-22 09:58:09",
  },
  {
    sender: "bob@customer.com",
    subject: "Urgent request: system access blocked",
    body: "Despite multiple attempts, I cannot reset my password. The reset link doesn't seem to work.",
    sent_date: "2025-08-19 13:58:09",
  },
]

export class EmailService {
  private static retrievalService = new EmailRetrievalService()

  // Simulate fetching emails from email provider
  static async fetchEmails(): Promise<Email[]> {
    try {
      // Sync emails from external providers first
      await this.retrievalService.syncEmails()

      const collection = await getEmailsCollection()

      // Check if we need to seed the database
      const count = await collection.countDocuments()
      if (count === 0) {
        console.log("[v0] Seeding database with initial emails...")
        await this.seedDatabase()
      }

      // Fetch all emails from MongoDB
      const emails = await collection.find({}).sort({ sent_date: -1 }).toArray()

      // Process emails that haven't been analyzed yet
      const processedEmails = []
      for (const email of emails) {
        if (!email.category || !email.ai_analysis) {
          const processed = await this.processEmailWithAI(email)
          await collection.updateOne({ _id: email._id }, { $set: processed })
          processedEmails.push({ ...email, ...processed })
        } else {
          processedEmails.push(email)
        }
      }

      return processedEmails
    } catch (error) {
      console.error("[v0] Error fetching emails:", error)
      return []
    }
  }

  // Filter emails based on keywords and criteria
  static filterSupportEmails(emails: Email[]): Email[] {
    const supportKeywords = [
      "support",
      "help",
      "issue",
      "problem",
      "bug",
      "error",
      "urgent",
      "critical",
      "billing",
      "payment",
      "refund",
      "technical",
      "api",
      "integration",
      "documentation",
    ]

    return emails.filter((email) => {
      const content = `${email.subject} ${email.body}`.toLowerCase()
      return supportKeywords.some((keyword) => content.includes(keyword))
    })
  }

  // Categorize email based on content
  static categorizeEmail(email: Email): Email["category"] {
    const subject = email.subject.toLowerCase()
    const body = email.body.toLowerCase()
    const content = `${subject} ${body}`

    if (content.includes("payment") || content.includes("billing") || content.includes("refund")) {
      return "billing"
    }
    if (content.includes("api") || content.includes("technical") || content.includes("integration")) {
      return "technical"
    }
    if (content.includes("support") || content.includes("help") || content.includes("issue")) {
      return "support"
    }
    return "general"
  }

  // Determine priority based on urgency indicators
  static determinePriority(email: Email): Email["priority"] {
    const content = `${email.subject} ${email.body}`.toLowerCase()

    const highPriorityKeywords = ["urgent", "critical", "emergency", "asap", "immediately"]
    const lowPriorityKeywords = ["feature request", "suggestion", "thank you", "feedback"]

    if (highPriorityKeywords.some((keyword) => content.includes(keyword))) {
      return "high"
    }
    if (lowPriorityKeywords.some((keyword) => content.includes(keyword))) {
      return "low"
    }
    return "medium"
  }

  // Analyze sentiment of email content
  static analyzeSentiment(email: Email): Email["sentiment"] {
    const content = `${email.subject} ${email.body}`.toLowerCase()

    const positiveKeywords = ["thank", "great", "excellent", "love", "amazing", "wonderful"]
    const negativeKeywords = ["frustrated", "angry", "terrible", "awful", "hate", "disappointed"]

    const positiveCount = positiveKeywords.filter((keyword) => content.includes(keyword)).length
    const negativeCount = negativeKeywords.filter((keyword) => content.includes(keyword)).length

    if (positiveCount > negativeCount) return "positive"
    if (negativeCount > positiveCount) return "negative"
    return "neutral"
  }

  // Process email with AI analysis
  static async processEmailWithAI(email: Email): Promise<Partial<Email>> {
    try {
      console.log("[v0] Processing email with Gemini AI:", email.subject)

      const analysis = await analyzeEmailWithGemini(email.subject, email.body)

      return {
        category: analysis.category,
        priority: analysis.priority,
        sentiment: analysis.sentiment,
        urgency_score: analysis.urgency_score,
        confidence_score: analysis.confidence_score,
        ai_analysis: {
          key_points: analysis.key_points,
          suggested_actions: analysis.suggested_actions,
          complexity_score: analysis.complexity_score,
          estimated_resolution_time: analysis.estimated_resolution_time,
        },
        updated_at: new Date(),
      }
    } catch (error) {
      console.error("[v0] Error processing email with AI:", error)
      // Fallback to basic analysis
      return this.basicEmailAnalysis(email)
    }
  }

  // Fallback analysis method
  static basicEmailAnalysis(email: Email): Partial<Email> {
    const content = `${email.subject} ${email.body}`.toLowerCase()

    // Basic categorization
    let category: Email["category"] = "general"
    if (content.includes("payment") || content.includes("billing") || content.includes("refund")) {
      category = "billing"
    } else if (content.includes("api") || content.includes("technical") || content.includes("integration")) {
      category = "technical"
    } else if (content.includes("support") || content.includes("help") || content.includes("issue")) {
      category = "support"
    }

    // Basic priority detection
    let priority: Email["priority"] = "medium"
    const highPriorityKeywords = ["urgent", "critical", "emergency", "asap", "immediately"]
    if (highPriorityKeywords.some((keyword) => content.includes(keyword))) {
      priority = "high"
    }

    // Basic sentiment analysis
    let sentiment: Email["sentiment"] = "neutral"
    const negativeKeywords = ["frustrated", "angry", "terrible", "awful", "hate", "disappointed"]
    if (negativeKeywords.some((keyword) => content.includes(keyword))) {
      sentiment = "negative"
    }

    return {
      category,
      priority,
      sentiment,
      urgency_score: priority === "high" ? 80 : priority === "medium" ? 50 : 20,
      confidence_score: 60,
      ai_analysis: {
        key_points: ["Basic analysis - AI unavailable"],
        suggested_actions: ["Manual review recommended"],
        complexity_score: 50,
        estimated_resolution_time: "2-4 hours",
      },
      updated_at: new Date(),
    }
  }

  static async seedDatabase(): Promise<void> {
    try {
      const collection = await getEmailsCollection()

      const emailsToInsert = seedEmails.map((email) => ({
        ...email,
        sent_date: new Date(email.sent_date).toISOString(),
        status: "unread" as const,
        created_at: new Date(),
        updated_at: new Date(),
      }))

      await collection.insertMany(emailsToInsert)
      console.log("[v0] Database seeded with", emailsToInsert.length, "emails")
    } catch (error) {
      console.error("[v0] Error seeding database:", error)
    }
  }

  static async updateEmailStatus(emailId: string, status: Email["status"]): Promise<boolean> {
    try {
      const collection = await getEmailsCollection()
      const result = await collection.updateOne({ _id: emailId }, { $set: { status, updated_at: new Date() } })
      return result.modifiedCount > 0
    } catch (error) {
      console.error("[v0] Error updating email status:", error)
      return false
    }
  }

  static async getEmailById(emailId: string): Promise<Email | null> {
    try {
      const collection = await getEmailsCollection()
      return await collection.findOne({ _id: emailId })
    } catch (error) {
      console.error("[v0] Error fetching email by ID:", error)
      return null
    }
  }
}
