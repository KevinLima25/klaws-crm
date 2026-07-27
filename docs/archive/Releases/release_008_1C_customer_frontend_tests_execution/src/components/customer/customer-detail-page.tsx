"use client";

interface Props {
  customerId: string;
}

export function CustomerDetailPage({ customerId }: Props) {
  return (
    <main className="space-y-6 p-6">
      <header className="border-b pb-4">
        <p className="text-sm text-muted-foreground">Cliente</p>
        <h1 className="text-2xl font-semibold">Carregando cadastro...</h1>
        <p className="mt-2 font-mono text-sm">ID: {customerId}</p>
      </header>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded border p-4">Matrícula e dados pessoais</div>
        <div className="rounded border p-4">Contatos e endereços</div>
        <div className="rounded border p-4">Dependentes</div>
        <div className="rounded border p-4">Documentos</div>
      </section>
    </main>
  );
}
