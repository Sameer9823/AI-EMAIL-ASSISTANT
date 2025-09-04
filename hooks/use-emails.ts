"use client"

import { useState, useEffect } from "react"
import type { Email } from "@/lib/email-service"

export function useEmails() {
  const [emails, setEmails] = useState<Email[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEmails = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/emails")
      const data = await response.json()

      if (data.success) {
        setEmails(data.emails)
        setError(null)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError("Failed to fetch emails")
      console.error("Error fetching emails:", err)
    } finally {
      setLoading(false)
    }
  }

  const updateEmailStatus = async (id: string, status: Email["status"]) => {
    try {
      const response = await fetch(`/api/emails/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        setEmails((prev) => prev.map((email) => (email.id === id ? { ...email, status } : email)))
      }
    } catch (err) {
      console.error("Error updating email status:", err)
    }
  }

  useEffect(() => {
    fetchEmails()
  }, [])

  return {
    emails,
    loading,
    error,
    refetch: fetchEmails,
    updateEmailStatus,
  }
}
