"use client";

import { useState } from "react";
import { CustomerSearchBar } from "./customer-search-bar";
import { CustomerTable } from "./customer-table";

export function CustomerWorkspace() {
  const [query, setQuery] = useState("");

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">Clientes</h1>
        <p className="text-sm text-muted-foreground">
          Consulte por matrícula, CPF, telefone, e-mail ou nome.
        </p>
      </header>

      <CustomerSearchBar value={query} onChange={setQuery} />
      <CustomerTable query={query} />
    </main>
  );
}
