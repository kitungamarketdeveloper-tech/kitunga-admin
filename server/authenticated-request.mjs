/**
 * Rotate a backend token once per BFF session, even when HTTP requests and
 * live connections concurrently discover an expired access token.
 */
export async function authenticatedRequest({ session, run, refresh, invalidate }) {
  const original = session.accessToken;
  let result = await run(original);
  if (result.status !== 401) return result;

  if (original === session.accessToken) {
    session.pending ??= (async () => {
      const { data, status } = await refresh(session.refreshToken);
      if (status === 401 || status === 403) invalidate();
      if (status !== 200) return status;
      if (typeof data?.accessToken !== "string" || !data.accessToken ||
          typeof data?.refreshToken !== "string" || !data.refreshToken) {
        invalidate();
        return 502;
      }
      session.accessToken = data.accessToken;
      session.refreshToken = data.refreshToken;
      return 200;
    })().finally(() => delete session.pending);

    const status = await session.pending;
    if (status !== 200) return { status, data: null };
  }

  result = await run(session.accessToken);
  if (result.status === 401) invalidate();
  return result;
}
