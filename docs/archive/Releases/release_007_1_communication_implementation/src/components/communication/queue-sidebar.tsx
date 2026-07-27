"use client";

interface Props {
  selectedId: string | null;
  onSelect(id: string): void;
}

export function QueueSidebar({ selectedId, onSelect }: Props) {
  return (
    <aside className="border-r p-4" aria-label="Filas de atendimento">
      <h2 className="mb-4 font-semibold">Filas</h2>
      <p className="text-sm text-muted-foreground">
        Conectar à consulta de filas autorizadas.
      </p>
      <button
        type="button"
        className="mt-4 rounded border px-3 py-2"
        aria-pressed={selectedId === "placeholder"}
        onClick={() => onSelect("placeholder")}
      >
        Fila de exemplo
      </button>
    </aside>
  );
}
