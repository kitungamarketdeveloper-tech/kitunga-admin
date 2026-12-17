import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("RTK Query mutualise les lectures et purge les données à la déconnexion", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { store } = await vite.ssrLoadModule("/src/app/store.ts");
  const { authApi } = await vite.ssrLoadModule(
    "/src/features/auth/api/authApi.ts",
  );
  const { endSession, checkSession, expireSession } = await vite.ssrLoadModule(
    "/src/shared/session/session.ts",
  );
  assert.deepEqual(Object.keys(store.getState()).sort(), ["adminApi","session"]);
  let account = "first",
    requests = 0;
  const NativeRequest = globalThis.Request;
  t.mock.method(globalThis, "fetch", async (request) => {
    requests++;
    assert.equal(request.headers.get("X-Kitunga"), "admin");
    if (request.url.endsWith("/login"))
      return Response.json({ ticket: "private-ticket" });
    return Response.json({ firstName: account, permissions: [] });
  });
  globalThis.Request = class extends NativeRequest {
    constructor(input, init) {
      super(
        typeof input === "string"
          ? new URL(input, "https://admin.example")
          : input,
        init,
      );
    }
  };
  t.after(() => {
    globalThis.Request = NativeRequest;
    store.dispatch(authApi.util.resetApiState());
  });
  const read = () => store.dispatch(authApi.endpoints.me.initiate()).unwrap();
  const [first, second] = await Promise.all([read(), read()]);
  assert.equal(first.firstName, "first");
  assert.deepEqual(first, second);
  assert.equal(requests, 1);
  const challenge = await store
    .dispatch(
      authApi.endpoints.authenticate.initiate(
        { path: "login", body: { password: "private-password" } },
        { track: false },
      ),
    )
    .unwrap();
  assert.equal(challenge.ticket, "private-ticket");
  assert.doesNotMatch(
    JSON.stringify(store.getState()),
    /private-password|private-ticket/,
  );
  store.dispatch(endSession("Fin"));
  assert.deepEqual(store.getState()[authApi.reducerPath].queries, {});
  assert.equal(store.getState().session.signedOut, true);
  store.dispatch(checkSession());
  account = "second";
  assert.equal((await read()).firstName, "second");
  store.dispatch(expireSession());
  assert.equal(store.getState().session.expired, true);
  assert.deepEqual(store.getState()[authApi.reducerPath].queries, {});
});
