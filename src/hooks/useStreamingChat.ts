"use client"

import { useRef, useState, useCallback } from "react"

export interface StreamChatMessage {
  role: "system" | "user" | "assistant"
  content: string
}

export function useStreamingChat() {
  const abortRef = useRef<AbortController | null>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [currentStream, setCurrentStream] = useState("")

  const send = useCallback(async ({
    messages,
    model,
    onComplete,
    onError,
  }: {
    messages: StreamChatMessage[]
    model: string
    onComplete: (text: string) => void
    onError?: (err: Error) => void
  }) => {
    console.log("useStreamingChat send called", { messages, model })
    // Abort any in-flight request before starting a new one
    if (abortRef.current) {
      abortRef.current.abort()
    }

    const controller = new AbortController()
    abortRef.current = controller

    setIsStreaming(true)
    setCurrentStream("")

    let accumulated = ""

    try {
      console.log("Fetching /api/chat...")
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, model, stream: true }),
        signal: controller.signal,
      })

      console.log("Response status:", res.status)
      if (!res.ok) {
        const errData = await res.json()
        console.error("Error data:", errData)
        throw new Error(errData.error || "AI request failed")
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) throw new Error("No response body")

      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          console.log("Stream done, accumulated:", accumulated)
          break
        }
        const chunk = decoder.decode(value, { stream: true })
        if (chunk) {
          console.log("Received chunk:", chunk)
          accumulated += chunk
          setCurrentStream(accumulated)
        }
      }

      // Only commit if this request was NOT aborted mid-flight
      // (avoids writing stale state when user sends a new message)
      if (!controller.signal.aborted) {
        console.log("Calling onComplete with accumulated:", accumulated)
        onComplete(accumulated)
        // Clear the stream after completion
        setCurrentStream("")
      }
    } catch (err: any) {
      console.error("useStreamingChat error:", err)
      // AbortError = intentional cancel, swallow silently
      if (err.name === "AbortError") return
      onError?.(err instanceof Error ? err : new Error(String(err)))
    } finally {
      // Only reset if this is still the active controller
      if (abortRef.current === controller) {
        abortRef.current = null
        setIsStreaming(false)
      }
    }
  }, [])

  const abort = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setIsStreaming(false)
    setCurrentStream("")
  }, [])

  return { isStreaming, currentStream, send, abort }
}
