import { NextResponse } from "next/server"
import { EmailRetrievalService } from "@/lib/email-providers"

export async function POST() {
  try {
    const retrievalService = new EmailRetrievalService()
    await retrievalService.syncEmails()

    return NextResponse.json({
      success: true,
      message: "Email sync completed successfully",
    })
  } catch (error) {
    console.error("[v0] Email sync error:", error)
    return NextResponse.json({ success: false, error: "Failed to sync emails" }, { status: 500 })
  }
}
