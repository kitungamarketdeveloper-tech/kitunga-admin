import ts from "typescript";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { posix as path } from "node:path";

const files = readdirSync("src", { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) =>
    path
      .join(entry.parentPath.replaceAll("\\", "/"), entry.name)
      .replace(/^src\//, ""),
  );
const errors = new Set(),
  graph = new Map();
const fail = (file, msg) => errors.add("src/" + file + " — " + msg);
const sources = new Set(files.filter((file) => /\.tsx?$/.test(file)));

for (const file of files) {
  const [layer, domain, folder] = file.split("/");
  if (
    file !== "main.tsx" &&
    !["app", "assets", "shared", "features"].includes(layer)
  )
    fail(file, "placer le fichier dans app, assets, features ou shared");
  if (!sources.has(file)) continue;
  if (/(^|\/)(demo|demoDetail|mock|fixtures?)(\/|\.[cm]?tsx?$)/i.test(file))
    fail(file, "données de démonstration interdites dans src");
  if (/^shared\/(accounts|disputes|orders|rider-pay)\//.test(file))
    fail(file, "ancien domaine simulé interdit dans shared");
  if (
    layer === "features" &&
    (!domain || !existsSync("src/features/" + domain + "/index.ts"))
  )
    fail(file, "index.ts public manquant");
  const source = ts.createSourceFile(
    file,
    readFileSync("src/" + file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const edges = new Set();
  graph.set(file, edges);
  const page = layer === "features" && folder === "pages";
  const components = [];
  function checkImport(spec) {
    if (!spec.startsWith(".")) return;
    const target = path.join(path.dirname(file), spec);
    const [dest, other, section] = target.split("/");
    if (dest === ".." || target === "main" || target === "main.tsx")
      fail(file, "import hors périmètre " + spec);
    if (layer === "shared" && !["assets", "shared"].includes(dest))
      fail(file, "shared ne dépend pas de " + target);
    if (layer === "features") {
      if (dest === "app" || (dest === "features" && other !== domain))
        fail(file, "dépendance métier interdite " + target);
      if (
        dest === "features" &&
        section === "pages" &&
        ["model", "components", "api", "pages"].includes(folder)
      )
        fail(file, "une page ne doit pas être importée ici");
      if (
        dest === "features" &&
        ["api", "model"].includes(folder) &&
        section === "components"
      )
        fail(file, "la logique ne dépend pas des composants");
    }
    if (
      layer !== "features" &&
      dest === "features" &&
      section &&
      !/^index(\.ts)?$/.test(section)
    )
      fail(file, "passer par features/" + other + "/index.ts");
    const resolved = [
      target,
      target + ".ts",
      target + ".tsx",
      target + "/index.ts",
      target + "/index.tsx",
    ].find((t) => sources.has(t));
    if (resolved) edges.add(resolved);
    else if (!/\.(css|svg|woff2|png|jpg|jpeg|webp)$/.test(target))
      fail(file, "import interne introuvable " + spec);
  }
  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier
    )
      checkImport(node.moduleSpecifier.text);
    if (ts.isCallExpression(node)) {
      if (
        node.expression.kind === ts.SyntaxKind.ImportKeyword &&
        ts.isStringLiteral(node.arguments[0])
      )
        checkImport(node.arguments[0].text);
      const name = node.expression.getText(source).split(".").pop();
      if (
        name === "fetch" ||
        (name === "createApi" && file !== "shared/api/baseApi.ts")
      )
        fail(file, "utiliser RTK Query et baseApi");
      if (name === "injectEndpoints" && folder !== "api")
        fail(file, "déclarer les endpoints dans features/<domaine>/api");
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  for (const n of source.statements) {
    if (ts.isFunctionDeclaration(n) && n.name && /^[A-Z]/.test(n.name.text))
      components.push(n.name.text);
    if (ts.isVariableStatement(n))
      for (const d of n.declarationList.declarations)
        if (
          d.initializer &&
          /^[A-Z]/.test(d.name.getText(source)) &&
          (ts.isArrowFunction(d.initializer) ||
            ts.isFunctionExpression(d.initializer))
        )
          components.push(d.name.getText(source));
  }
  if (
    page &&
    (!/^[A-Z]\w*Page\.tsx$/.test(path.basename(file)) ||
      components.length !== 1 ||
      components[0] !== path.basename(file, ".tsx"))
  )
    fail(file, "un composant par page, nommé comme le fichier XxxPage.tsx");
  if (!page && components.some((name) => name.endsWith("Page")))
    fail(file, "déplacer cet écran dans pages/");
}
const done = new Set(),
  active = new Set();
function traverse(file) {
  if (active.has(file))
    return fail(file, "cycle " + [...active, file].join(" → "));
  if (done.has(file)) return;
  active.add(file);
  for (const target of graph.get(file)) traverse(target);
  active.delete(file);
  done.add(file);
}
for (const file of sources) traverse(file);
if (errors.size) {
  console.error([...errors].join("\n"));
  process.exitCode = 1;
} else
  console.log(
    "Architecture vérifiée sur " + sources.size + " modules TypeScript.",
  );
