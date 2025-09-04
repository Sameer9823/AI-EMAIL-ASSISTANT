import { google } from "googleapis"
import nodemailer from "nodemailer"
import { getEmailsCollection, type Email } from "./mongodb"

export interface EmailProvider {
  name: string
  fetchEmails(): Promise<RawEmail[]>
}

export interface RawEmail {
  id: string
  from: string
  to: string
  subject: string
  body: string
  date: Date
  headers?: Record<string, string>
}

// Gmail API Integration
export class GmailProvider implements EmailProvider {
  name = "Gmail"
  private auth: any

  constructor() {
    this.auth = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      process.env.GMAIL_REDIRECT_URI,
    )

    this.auth.setCredentials({
      refresh_token: process.env.GMAIL_REFRESH_TOKEN,
    })
  }

  async fetchEmails(): Promise<RawEmail[]> {
    try {
      const gmail = google.gmail({ version: "v1", auth: this.auth })

      // Get list of messages
      const response = await gmail.users.messages.list({
        userId: "me",
        maxResults: 50,
        q: "is:unread", // Only fetch unread emails
      })

      const messages = response.data.messages || []
      const emails: RawEmail[] = []

      // Fetch details for each message
      for (const message of messages) {
        if (message.id) {
          const details = await gmail.users.messages.get({
            userId: "me",
            id: message.id,
            format: "full",
          })

          const headers = details.data.payload?.headers || []
          const getHeader = (name: string) => headers.find((h) => h.name === name)?.value || ""

          emails.push({
            id: message.id,
            from: getHeader("From"),
            to: getHeader("To"),
            subject: getHeader("Subject"),
            body: this.extractEmailBody(details.data.payload),
            date: new Date(Number.parseInt(details.data.internalDate || "0")),
            headers: Object.fromEntries(headers.map((h) => [h.name || "", h.value || ""])),
          })
        }
      }

      return emails
    } catch (error) {
      console.error("[v0] Gmail fetch error:", error)
      return []
    }
  }

  private extractEmailBody(payload: any): string {
    if (payload.body?.data) {
      return Buffer.from(payload.body.data, "base64").toString()
    }

    if (payload.parts) {
      for (const part of payload.parts) {
        if (part.mimeType === "text/plain" && part.body?.data) {
          return Buffer.from(part.body.data, "base64").toString()
        }
      }
    }

    return ""
  }
}

// Mailtrap SMTP Integration
export class MailtrapProvider implements EmailProvider {
  name = "Mailtrap"
  private transporter: any

  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.MAILTRAP_HOST || "smtp.mailtrap.io",
      port: Number.parseInt(process.env.MAILTRAP_PORT || "2525"),
      auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASS,
      },
    })
  }

  async fetchEmails(): Promise<RawEmail[]> {
    try {
      // Note: Mailtrap is primarily for testing outbound emails
      // For inbox functionality, you'd need to use Mailtrap's API
      const response = await fetch(`https://mailtrap.io/api/v1/inboxes/${process.env.MAILTRAP_INBOX_ID}/messages`, {
        headers: {
          Authorization: `Bearer ${process.env.MAILTRAP_API_TOKEN}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error(`Mailtrap API error: ${response.statusText}`)
      }

      const data = await response.json()

      return data.map((msg: any) => ({
        id: msg.id.toString(),
        from: msg.from_email,
        to: msg.to_email,
        subject: msg.subject,
        body: msg.text_body || msg.html_body,
        date: new Date(msg.created_at),
        headers: msg.headers || {},
      }))
    } catch (error) {
      console.error("[v0] Mailtrap fetch error:", error)
      return []
    }
  }
}

// Email Retrieval Service
export class EmailRetrievalService {
  private providers: EmailProvider[] = []

  constructor() {
    // Initialize providers based on available environment variables
    if (process.env.GMAIL_CLIENT_ID) {
      this.providers.push(new GmailProvider())
    }
    if (process.env.MAILTRAP_API_TOKEN) {
      this.providers.push(new MailtrapProvider())
    }
  }

  async fetchAllEmails(): Promise<Email[]> {
    const allEmails: Email[] = []

    for (const provider of this.providers) {
      try {
        console.log(`[v0] Fetching emails from ${provider.name}...`)
        const rawEmails = await provider.fetchEmails()

        // Convert raw emails to our Email format and store in database
        for (const rawEmail of rawEmails) {
          const email = await this.processAndStoreEmail(rawEmail, provider.name)
          if (email) {
            allEmails.push(email)
          }
        }
      } catch (error) {
        console.error(`[v0] Error fetching from ${provider.name}:`, error)
      }
    }

    return allEmails
  }

  private async processAndStoreEmail(rawEmail: RawEmail, source: string): Promise<Email | null> {
    try {
      const collection = await getEmailsCollection()

      // Check if email already exists
      const existing = await collection.findOne({
        $or: [
          { "headers.messageId": rawEmail.headers?.messageId },
          { sender: rawEmail.from, subject: rawEmail.subject, sent_date: rawEmail.date.toISOString() },
        ],
      })

      if (existing) {
        return existing
      }

      // Create new email document
      const email: Omit<Email, "_id"> = {
        sender: rawEmail.from,
        subject: rawEmail.subject,
        body: rawEmail.body,
        sent_date: rawEmail.date.toISOString(),
        status: "unread",
        created_at: new Date(),
        updated_at: new Date(),
      }

      const result = await collection.insertOne(email)
      return { ...email, _id: result.insertedId.toString() }
    } catch (error) {
      console.error("[v0] Error storing email:", error)
      return null
    }
  }

  async syncEmails(): Promise<void> {
    console.log("[v0] Starting email sync...")
    const emails = await this.fetchAllEmails()
    console.log(`[v0] Synced ${emails.length} new emails`)
  }
}
