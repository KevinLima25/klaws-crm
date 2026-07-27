"use client";

interface Props {
  queueId: string | null;
  selectedId: string | null;
  onSelect(id: string): void;
}

export function ConversationList({ queueId, selectedId, onSelect }: Props) {
  return (
    <section className="border-r p-4" aria-label="Conversas">
      <h2 className="mb-4 font-semibold">Conversas</h2>
      {!queueId ? (
        <p className="text-sm text-muted-foreground">Selecione uma fila.</p>
      ) : (
        <button
          type="button"
          className="w-full rounded border p-3 text-left"
          aria-pressed={selectedId === "placeholder"}
          onClick={() => onSelect("placeholder")}
        >
          Conversa de exemplo
        </button>
      )}
    </section>
  );
}
