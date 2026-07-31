"use client"

import { useState } from "react"
import { QueueSidebar } from "./queue-sidebar"
import { ConversationList } from "./conversation-list"
import { ConversationPanel } from "./conversation-panel"

interface Queue {
  id: string
  code: string
  name: string
  department_id: string
}

interface ConversationEntry {
  id: string
  status: string
  conversation: {
    id: string
    contact_id: string
    status: string
    mode: string
    last_message_at: string
  }
}

export function CommunicationShell() {
  const [queueId, setQueueId] = useState<string | null>(null)
  const [queues, setQueues] = useState<Queue[]>([])
  const [conversations, setConversations] = useState<ConversationEntry[]>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  return (
    <main className="grid min-h-[calc(100vh-4rem)] grid-cols-[16rem_22rem_1fr]">
      <QueueSidebar
        selectedId={queueId}
        onSelect={(id) => {
          setQueueId(id)
          setConversationId(null)
        }}
        queues={queues}
        onQueuesChange={setQueues}
        loading={loading}
        onLoadingChange={setLoading}
      />
      <ConversationList
        queueId={queueId}
        selectedId={conversationId}
        onSelect={setConversationId}
        conversations={conversations}
        onConversationsChange={setConversations}
        loading={loading}
        onLoadingChange={setLoading}
      />
      <ConversationPanel
        conversationId={conversationId}
        onConversationsChange={(entries: unknown[]) => setConversations(entries as ConversationEntry[])}
      />
    </main>
  )
}
