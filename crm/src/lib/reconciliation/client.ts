export async function reconciliationFetch<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...init?.headers,
    },
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.error?.code ?? "RECONCILIATION_REQUEST_FAILED");
  }

  return payload.data as T;
}
