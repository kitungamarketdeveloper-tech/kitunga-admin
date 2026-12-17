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
  assert.equal(groups.flatMap((g) => g.items).length, 12);
  assert.equal(resolveRoute("")[0], "accueil");
  assert.equal(resolveRoute("#/introuvable"), undefined);
  for (const route of routes)
    assert.equal(resolveRoute("#/" + route[0]), route);
  assert.equal(section("roles"), "audit");
  assert.equal(section("sessions"), "audit");
  assert.equal(section("mediatheque"), "catalogue");
  const rights = new Set();
  const can = (p) => rights.has(p);
  assert.equal(allowed("supervision", can), false);
  rights.add("missions.read");
  assert.equal(allowed("supervision", can), false);
  rights.delete("missions.read");
  rights.add("riders.location.read");
  assert.equal(allowed("supervision", can), false);
  rights.add("missions.read");
  assert.equal(allowed("supervision", can), true);
  assert.equal(resolveRoute("#/supervision")?.[0], "supervision");
  assert.equal(groups[0].items.findIndex(([id]) => id === "supervision"), groups[0].items.findIndex(([id]) => id === "missions") + 1);
  assert.equal(allowed("roles", can), false);
  rights.add("users.read");
  assert.equal(allowed("roles", can), true);
  rights.add("sessions.read");
  assert.equal(allowed("sessions", can), false);
  rights.add("security.read");
  assert.equal(allowed("sessions", can), true);
  assert.equal(allowed("introuvable", can), false);
  assert.equal(allowed("mes-sessions", () => false), true);
  const uuid="01234567-abcd-4000-8000-123456789abc";
  for(const [path,id] of [["catalogue/produits/"+uuid,"catalogue"],["utilisateurs/"+uuid,"utilisateurs"],["inscriptions/"+uuid,"inscriptions"],["commandes/KTC12345","commandes"],["missions/"+uuid,"missions"],["litiges/"+uuid,"litiges"],["transactions/paiements/"+uuid,"transactions"],["transactions/rapprochements","transactions"],["remunerations?mission="+uuid,"remunerations"],["remunerations/reglements","remunerations"],["alertes/historique","alertes"],["audit/"+uuid,"audit"]])assert.equal(resolveRoute("#/"+path)?.[0],id,path);
  for(const p of ["alertes/AL-001","transactions/RT-2026-001","litiges/KT04818","remunerations/KT04819/controle"])assert.equal(resolveRoute("#/"+p),undefined,p);
});
