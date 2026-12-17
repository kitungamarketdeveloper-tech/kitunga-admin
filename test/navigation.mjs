import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Navigation, liens directs et droits des registres", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { groups, routes, section, resolveRoute, allowed } =
    await vite.ssrLoadModule("/src/app/navigation/routes.ts");
  assert.equal(groups.flatMap((g) => g.items).length, 11);
  assert.equal(resolveRoute("")[0], "accueil");
  assert.equal(resolveRoute("#/introuvable"), undefined);
  for (const route of routes)
    assert.equal(resolveRoute("#/" + route[0]), route);
  assert.equal(section("roles"), "audit");
  assert.equal(section("sessions"), "audit");
  assert.equal(section("mediatheque"), "catalogue");
  const rights = new Set();
  const can = (p) => rights.has(p);
  assert.equal(allowed("roles", can), false);
  rights.add("users.read");
  assert.equal(allowed("roles", can), true);
  rights.add("sessions.read");
  assert.equal(allowed("sessions", can), false);
  rights.add("security.read");
  assert.equal(allowed("sessions", can), true);
});
