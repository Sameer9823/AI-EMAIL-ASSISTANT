import { NextResponse } from "next/server"
import { EmailService } from "@/lib/email-service"

export async function GET() {
  try {
    // Fetch emails from email service
    const emails = await EmailService.fetchEmails()

    // Filter for support-related emails
    const supportEmails = EmailService.filterSupportEmails(emails)

    // Process each email with AI analysis
    const processedEmails = supportEmails.map((email) => EmailService.processEmail(email))

    return NextResponse.json({
      success: true,
      emails: processedEmails,
      total: processedEmails.length,
    })
  } catch (error) {
    console.error("Error fetching emails:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch emails" }, { status: 500 })
  }
}
