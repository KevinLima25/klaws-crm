"use client";

interface Props {
  value: string;
  onChange(value: string): void;
}

export function EmployeeSearchBar({ value, onChange }: Props) {
  return (
    <div className="max-w-2xl">
      <label htmlFor="employee-search" className="mb-2 block text-sm font-medium">
        Buscar funcionário
      </label>
      <input
        id="employee-search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Matrícula, e-mail ou nome"
        className="w-full rounded border px-3 py-2"
      />
    </div>
  );
}
