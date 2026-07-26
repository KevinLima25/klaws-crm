"use client";

import { useState } from "react";
import { QueueSidebar } from "./queue-sidebar";
import { ConversationList } from "./conversation-list";
import { ConversationPanel } from "./conversation-panel";

export function CommunicationShell() {
  const [queueId, setQueueId] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);

  return (
    <main className="grid min-h-[calc(100vh-4rem)] grid-cols-[16rem_22rem_1fr]">
      <QueueSidebar selectedId={queueId} onSelect={setQueueId} />
      <ConversationList
        queueId={queueId}
        selectedId={conversationId}
        onSelect={setConversationId}
      />
      <ConversationPanel conversationId={conversationId} />
    </main>
  );
}
