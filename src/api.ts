export type Admin = {
  firstName: string;
  lastName: string;
  permissions: string[];
  superAdmin: boolean;
};
export async function api<T = void>(
  path: string,
  body?: object,
  method?: string,
): Promise<T> {
  const r = await fetch("/api/" + path, {
    method: method || (body ? "POST" : "GET"),
    headers: {
      "X-Kitunga": "admin",
      ...(body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
    },
    body: body instanceof FormData ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(40000),
  });
  if (!r.ok) throw r.status;
  return r.status === 204 ? (undefined as T) : await r.json();
}
export function message(e: unknown) {
  switch (e) {
    case 400:
      return "Vérifiez le format des informations saisies.";
    case 401:
      return "Identifiants ou code invalides. Si le délai est dépassé, recommencez la connexion.";
    case 403:
      return "Vous n’avez pas accès à cette page.";
    case 429:
      return "Trop de tentatives. Réessayez plus tard.";
    default:
      return "Service indisponible. Vérifiez votre connexion et réessayez.";
  }
}
