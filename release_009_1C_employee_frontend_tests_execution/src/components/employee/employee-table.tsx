"use client";

export function EmployeeTable({ query }: { query: string }) {
  return (
    <section aria-label="Resultados">
      {!query.trim() ? (
        <p className="text-sm text-muted-foreground">
          Informe um critério para iniciar a busca.
        </p>
      ) : (
        <div className="rounded border p-4">
          Integrar resultados paginados, CPF mascarado e ações autorizadas.
        </div>
      )}
    </section>
  );
}
