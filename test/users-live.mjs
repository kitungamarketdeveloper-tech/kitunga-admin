import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Protection des comptes et rôles", async t => {
 const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } });
 t.after(() => vite.close());
 const { mayManage, mayChangeRole, validReason, userName } = await vite.ssrLoadModule("/src/features/users/model/directory.ts");
 const user = { id: "target", role: "CUSTOMER", superAdmin: false, phone: "+243000", customerProfile: { displayName: "Market" } };
 assert.equal(userName(user), "Market");
 assert.equal(mayManage(user, "target", true, true), false);
 assert.equal(mayManage({ ...user, superAdmin: true }, "actor", true, true), false);
 assert.equal(mayManage({ ...user, role: "ADMIN" }, "actor", false, true), false);
 assert.equal(mayManage(user, "actor", false, true), true);
 assert.equal(mayChangeRole(user, "actor", true, true), true);
 assert.equal(mayChangeRole({ ...user, role: "RIDER" }, "actor", true, true), false);
 assert.equal(validReason("   "), false);
 assert.equal(validReason(" Motif valide "), true);
});
