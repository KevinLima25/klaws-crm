export async function communicationFetch<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...init?.headers,
    },
  })

  const payload = await response.json()

  if (!response.ok) {
    const code = payload?.error?.code ?? "COMMUNICATION_REQUEST_FAILED"
    const message = payload?.error?.message ?? "Request failed"
    throw new Error(code, { cause: message })
  }

  return payload.data as T
}
