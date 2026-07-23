"use client";

interface Props {
  conversationId: string | null;
}

export function ConversationPanel({ conversationId }: Props) {
  if (!conversationId) {
    return (
      <section className="grid place-items-center p-6">
        <p className="text-muted-foreground">Selecione uma conversa.</p>
      </section>
    );
  }

  return (
    <section className="flex min-w-0 flex-col">
      <header className="border-b p-4">
        <h1 className="font-semibold">Atendimento</h1>
      </header>
      <div className="flex-1 overflow-y-auto p-4">
        Integrar timeline de mensagens.
      </div>
      <footer className="border-t p-4">
        Integrar composer humano e ações.
      </footer>
    </section>
  );
}
