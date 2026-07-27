"use client";

interface Props {
  query: string;
}

export function CustomerTable({ query }: Props) {
  return (
    <section aria-label="Resultados da busca">
      {!query.trim() ? (
        <p className="text-sm text-muted-foreground">
          Informe um critério para iniciar a busca.
        </p>
      ) : (
        <div className="rounded border p-4">
          Integrar resultados paginados e mascarados.
        </div>
      )}
    </section>
  );
}
