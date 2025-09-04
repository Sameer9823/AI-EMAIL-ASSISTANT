import { NextResponse } from "next/server"
import { EmailService } from "@/lib/email-service"
import { AIAnalysisService } from "@/lib/ai-analysis"

export async function POST(request: Request) {
  try {
    const { emailId } = await request.json()

    // Fetch the specific email
    const emails = await EmailService.fetchEmails()
    const email = emails.find((e) => e.id === emailId)

    if (!email) {
      return NextResponse.json({ success: false, error: "Email not found" }, { status: 404 })
    }

    // Process email and generate analysis
    const processedEmail = EmailService.processEmail(email)
    const analysis = AIAnalysisService.analyzeEmail(processedEmail)

    // Generate response suggestions
    const suggestions = AIAnalysisService.generateResponseSuggestions(processedEmail, analysis)

    return NextResponse.json({
      success: true,
      email: processedEmail,
      analysis,
      suggestions,
    })
  } catch (error) {
    console.error("Error generating responses:", error)
    return NextResponse.json({ success: false, error: "Failed to generate responses" }, { status: 500 })
  }
}
