"use client";

import { useState } from "react";
import { EmployeeSearchBar } from "./employee-search-bar";
import { EmployeeTable } from "./employee-table";

export function EmployeeWorkspace() {
  const [query, setQuery] = useState("");

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">Funcionários</h1>
        <p className="text-sm text-muted-foreground">
          Consulte por matrícula interna, e-mail ou nome.
        </p>
      </header>

      <EmployeeSearchBar value={query} onChange={setQuery} />
      <EmployeeTable query={query} />
    </main>
  );
}
