export function statusOf(error: unknown) {
  return error && typeof error === "object" && "status" in error
    ? error.status
    : error;
}
export function message(e: unknown) {
  switch (statusOf(e)) {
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
