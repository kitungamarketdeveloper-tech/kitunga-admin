import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
test("Les violations des frontières React bloquent la compilation", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "kitunga-architecture-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const files = {
    "features/auth/index.ts": "export {LoginPage} from './pages/LoginPage'",
    "features/auth/pages/LoginPage.tsx":
      "export function LoginPage(){} export function ResetPage(){}",
    "features/media/index.ts": "import '../auth'",
    "shared/legacy.ts": "import '../features/media'",
    "app/App.tsx": "import '../features/auth/pages/LoginPage'",
    "shared/a.ts": "import './b'",
    "shared/b.ts": "import './a'",
    "rogue.ts": "fetch('/api')",
  };
  for (const [path, content] of Object.entries(files)) {
    const file = join(cwd, "src", path);
    mkdirSync(resolve(file, ".."), { recursive: true });
    writeFileSync(file, content);
  }
  const result = spawnSync(
    process.execPath,
    [resolve("scripts/check-architecture.mjs")],
    { cwd, encoding: "utf8" },
  );
  assert.equal(result.status, 1);
  for (const expected of [
    "un composant par page",
    "dépendance métier interdite",
    "shared ne dépend pas",
    "passer par features",
    "cycle",
    "utiliser RTK Query",
    "placer le fichier",
  ])
    assert.ok(result.stderr.includes(expected), result.stderr);
});
