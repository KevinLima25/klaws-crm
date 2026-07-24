"use client";

export function EmployeeDetailPage({ employeeId }: { employeeId: string }) {
  return (
    <main className="space-y-6 p-6">
      <header className="border-b pb-4">
        <p className="text-sm text-muted-foreground">Funcionário</p>
        <h1 className="text-2xl font-semibold">Carregando cadastro...</h1>
        <p className="mt-2 font-mono text-sm">ID: {employeeId}</p>
      </header>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded border p-4">Perfil e matrícula</div>
        <div className="rounded border p-4">Acesso e MFA</div>
        <div className="rounded border p-4">Atribuição atual</div>
        <div className="rounded border p-4">Permissões efetivas</div>
        <div className="rounded border p-4">Sessões</div>
        <div className="rounded border p-4">Auditoria</div>
      </section>
    </main>
  );
}
