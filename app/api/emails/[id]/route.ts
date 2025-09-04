import { NextResponse } from "next/server"
import { EmailService } from "@/lib/email-service"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const emails = await EmailService.fetchEmails()
    const email = emails.find((e) => e.id === params.id)

    if (!email) {
      return NextResponse.json({ success: false, error: "Email not found" }, { status: 404 })
    }

    const processedEmail = EmailService.processEmail(email)

    return NextResponse.json({
      success: true,
      email: processedEmail,
    })
  } catch (error) {
    console.error("Error fetching email:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch email" }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const { status } = await request.json()

    // In a real app, this would update the database
    console.log(`Updating email ${params.id} status to ${status}`)

    return NextResponse.json({
      success: true,
      message: "Email status updated",
    })
  } catch (error) {
    console.error("Error updating email:", error)
    return NextResponse.json({ success: false, error: "Failed to update email" }, { status: 500 })
  }
}
