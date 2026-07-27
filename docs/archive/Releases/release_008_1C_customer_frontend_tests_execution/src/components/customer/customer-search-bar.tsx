"use client";

interface Props {
  value: string;
  onChange(value: string): void;
}

export function CustomerSearchBar({ value, onChange }: Props) {
  return (
    <div className="max-w-2xl">
      <label htmlFor="customer-search" className="mb-2 block text-sm font-medium">
        Buscar cliente
      </label>
      <input
        id="customer-search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Matrícula, CPF, telefone, e-mail ou nome"
        className="w-full rounded border px-3 py-2"
      />
    </div>
  );
}
