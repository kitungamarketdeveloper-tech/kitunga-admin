import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Dossiers KYC", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (name) => vite.ssrLoadModule("/src/" + name + ".ts");
  const { project, permitted, register, initial, complete } = await load(
    "features/kyc/model/review",
  );
  const { samples } = await load("features/kyc/model/demo");
  const { profile } = await load("features/users/model/accounts");
  const { accounts } = await load("features/users/model/demo");
  const { decisions, record } = await load("shared/accounts/decisions");
  const { allowed, resolveRoute } = await load("app/navigation/routes");
  const day = "2027-01-02",
    files = samples(day);
  const current = (id, history = []) =>
    project(
      files.find((file) => file.id === id),
      history,
    );
  const all = () => true,
    read = (p) => p === "kyc.read";
  const event = (kind, documentId, account = "P2") => ({
    kind,
    documentId,
    account,
    reason: "Contrôle simulé",
    at: day,
    actor: "Admin",
  });
  await t.test("Filtres, période, pagination et accès direct", () => {
    const rows = files.map((file) => project(file, []));
    assert.equal(register(rows, { ...initial, period: 1 }, day).count, 2);
    assert.equal(register(rows, { ...initial, page: 2 }, day).rows.length, 3);
    assert.equal(
      register(rows, { ...initial, query: "hotel", role: "Grossiste" }, day)
        .rows[0].id,
      "W1",
    );
    assert.equal(
      register(rows, { ...initial, status: "rejected", period: 7 }, day).count,
      0,
    );
    assert.equal(resolveRoute("#/inscriptions/P2")[0], "inscriptions");
    assert.equal(
      allowed("inscriptions", (p) => p === "users.read"),
      false,
    );
  });
  await t.test("Document obligatoire manquant et lecture seule", () => {
    const file = current("P3");
    assert.equal(permitted(file, all, "approve", "attestation"), false);
    assert.equal(permitted(file, all, "approve"), false);
    assert.equal(permitted(file, read, "request"), false);
    assert.equal(permitted(file, all, "request"), true);
    assert.equal(permitted(file, read, "reject", "identity"), false);
    assert.equal(permitted(file, all, "suspend"), false);
  });
  await t.test("Toutes les pièces sont approuvées avant la clôture", () => {
    let events = current("P2").documents.map((d) => event("approve", d.id));
    assert.equal(complete(current("P2", events.slice(1))), false);
    assert.equal(permitted(current("P2", events), all, "approve"), true);
    events.push(event("reject", "photo"));
    assert.equal(complete(current("P2", events)), false);
    events.push(event("approve", "photo"), event("approve"));
    assert.equal(
      permitted(current("P2", events), all, "reject", "photo"),
      false,
    );
    const user = profile(
      accounts.find((a) => a.id === "P2"),
      events,
    );
    assert.equal(user.check, "verified");
    assert.equal(user.status, "initial");
  });
  await t.test(
    "Rejet et complément figent la demande, sans suspendre le compte",
    () => {
      for (const kind of ["reject", "request"]) {
        const history = decisions.reducer([], record(event(kind)));
        assert.equal(
          decisions.reducer(history, record(event("approve", "identity")))
            .length,
          1,
        );
        assert.equal(
          permitted(current("P2", history), all, "approve", "identity"),
          false,
        );
        assert.equal(current("P3", history).status, "pending");
        assert.equal(profile(accounts[1], history).status, "initial");
      }
    },
  );
  await t.test("Suspension administrative séparée de l’examen", () => {
    assert.equal(
      permitted(current("W1"), (p) => read(p) || p === "kyc.review", "suspend"),
      false,
    );
    assert.equal(
      permitted(
        current("W1"),
        (p) => read(p) || p === "users.manage",
        "suspend",
      ),
      true,
    );
    assert.equal(
      current("W1", [event("suspend", undefined, "W1")]).status,
      "suspended",
    );
  });

  await t.test(
    "Un complément lié à la demande rouvre le dossier sans réutiliser les approbations",
    () => {
      const account = "P3";
      const apply = (history, action) => decisions.reducer(history, action);
      const first = apply([], record(event("approve", "identity", account)));
      const requested = apply(
        first,
        record(event("request", undefined, account)),
      );
      const receipt = (patch = {}) =>
        decisions.actions.receiveSupplement({
          account,
          requestedAt: day,
          at: day + "T09:00:00Z",
          actor: "Demandeur",
          documents: ["attestation"],
          ...patch,
        });
      for (const patch of [
        { account: "P2" },
        { requestedAt: "2025-01-01" },
        { at: "2026-12-01" },
        { documents: [] },
      ]) {
        assert.equal(apply(requested, receipt(patch)), requested);
      }
      let history = apply(requested, receipt());
      assert.equal(apply(history, receipt()), history);
      const file = current(account, history);
      assert.equal(file.status, "pending");
      assert.ok(file.documents.every((d) => d.received));
      assert.ok(permitted(file, all, "approve", "identity"));
      assert.ok(!permitted(file, all, "approve"));
      const user = accounts.find((a) => a.id === account);
      assert.equal(profile(user, history).check, "pending");
      for (const doc of file.documents)
        history = apply(history, record(event("approve", doc.id, account)));
      assert.ok(permitted(current(account, history), all, "approve"));
      history = apply(history, record(event("approve", undefined, account)));
      assert.equal(current(account, history).status, "approved");
      assert.equal(profile(user, history).check, "verified");
      assert.equal(apply(history, receipt()), history);
      assert.equal(history.length, 7);
    },
  );
});
