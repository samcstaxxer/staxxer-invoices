export async function apiFetch<TResponse = unknown>(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<TResponse> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const errorBody = await safeJson(response);
    throw new Error(
      errorBody?.error ??
        `Request failed with status ${response.status} ${response.statusText}`,
    );
  }

  return response.json() as Promise<TResponse>;
}

async function safeJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

