import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

export interface AIAnalysis {
  category: "support" | "billing" | "technical" | "general"
  priority: "high" | "medium" | "low"
  sentiment: "positive" | "neutral" | "negative"
  urgency_score: number
  confidence_score: number
  key_points: string[]
  suggested_actions: string[]
  complexity_score: number
  estimated_resolution_time: string
}

export async function analyzeEmailWithGemini(subject: string, body: string): Promise<AIAnalysis> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" })

    const prompt = `
    Analyze this customer support email and provide a JSON response with the following structure:
    
    Email Subject: "${subject}"
    Email Body: "${body}"
    
    Please analyze and return JSON with:
    {
      "category": "support|billing|technical|general",
      "priority": "high|medium|low", 
      "sentiment": "positive|neutral|negative",
      "urgency_score": 0-100,
      "confidence_score": 0-100,
      "key_points": ["point1", "point2", "point3"],
      "suggested_actions": ["action1", "action2"],
      "complexity_score": 0-100,
      "estimated_resolution_time": "time estimate"
    }
    
    Consider:
    - Urgency indicators (urgent, asap, immediately, etc.)
    - Technical complexity
    - Customer sentiment and tone
    - Business impact
    - Required expertise level
    
    Return only valid JSON, no additional text.
    `

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    console.log("[v0] Gemini AI response:", text)

    try {
      return JSON.parse(text)
    } catch (parseError) {
      console.error("[v0] Failed to parse Gemini response:", parseError)
      // Fallback analysis
      return {
        category: "general",
        priority: "medium",
        sentiment: "neutral",
        urgency_score: 50,
        confidence_score: 60,
        key_points: ["Email analysis pending"],
        suggested_actions: ["Review manually"],
        complexity_score: 50,
        estimated_resolution_time: "2-4 hours",
      }
    }
  } catch (error) {
    console.error("[v0] Gemini AI analysis error:", error)
    // Fallback analysis
    return {
      category: "general",
      priority: "medium",
      sentiment: "neutral",
      urgency_score: 50,
      confidence_score: 30,
      key_points: ["AI analysis unavailable"],
      suggested_actions: ["Manual review required"],
      complexity_score: 50,
      estimated_resolution_time: "2-4 hours",
    }
  }
}

export async function generateResponseWithGemini(
  emailSubject: string,
  emailBody: string,
  tone = "professional",
  context?: string,
): Promise<{ content: string; confidence_score: number }> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" })

    const prompt = `
    Generate a ${tone} customer support response to this email:
    
    Subject: "${emailSubject}"
    Body: "${emailBody}"
    ${context ? `Additional Context: ${context}` : ""}
    
    Requirements:
    - Use a ${tone} tone
    - Be helpful and solution-oriented
    - Keep it concise but complete
    - Include next steps if applicable
    - Be empathetic to customer concerns
    
    Return only the email response content, no additional formatting or explanations.
    `

    const result = await model.generateContent(prompt)
    const response = await result.response
    const content = response.text()

    console.log("[v0] Generated response with Gemini")

    return {
      content: content.trim(),
      confidence_score: 85,
    }
  } catch (error) {
    console.error("[v0] Gemini response generation error:", error)
    return {
      content: `Thank you for contacting us regarding "${emailSubject}". We have received your message and will respond within 24 hours. If this is urgent, please contact our support team directly.`,
      confidence_score: 50,
    }
  }
}
