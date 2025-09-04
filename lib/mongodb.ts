import { MongoClient, type Db, type Collection } from "mongodb"

let client: MongoClient
let db: Db

export interface Email {
  _id?: string
  sender: string
  subject: string
  body: string
  sent_date: string
  category?: string
  priority?: "high" | "medium" | "low"
  sentiment?: "positive" | "neutral" | "negative"
  urgency_score?: number
  confidence_score?: number
  status?: "unread" | "read" | "responded"
  ai_analysis?: {
    key_points: string[]
    suggested_actions: string[]
    complexity_score: number
    estimated_resolution_time: string
  }
  created_at?: Date
  updated_at?: Date
}

export interface Response {
  _id?: string
  email_id: string
  content: string
  tone: string
  confidence_score: number
  template_used?: string
  created_at?: Date
}

export async function connectToDatabase(): Promise<Db> {
  if (db) {
    return db
  }

  try {
    const uri = process.env.MONGODB_URI || "mongodb://localhost:27017"
    const dbName = process.env.MONGODB_DB_NAME || "ai_email_assistant"

    client = new MongoClient(uri)
    await client.connect()
    db = client.db(dbName)

    console.log("[v0] Connected to MongoDB")
    return db
  } catch (error) {
    console.error("[v0] MongoDB connection error:", error)
    throw error
  }
}

export async function getEmailsCollection(): Promise<Collection<Email>> {
  const database = await connectToDatabase()
  return database.collection<Email>("emails")
}

export async function getResponsesCollection(): Promise<Collection<Response>> {
  const database = await connectToDatabase()
  return database.collection<Response>("responses")
}

export async function closeConnection(): Promise<void> {
  if (client) {
    await client.close()
  }
}
