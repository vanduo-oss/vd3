import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { parse, compileScript } from "vue/compiler-sfc";
const require = createRequire(import.meta.url);
const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const skill = readFileSync("SKILL.md", "utf8");
if (!/^---\nname: \S+\ndescription: Use when [^\n]+\n---/.test(skill)) {
  throw new Error("Skill needs a name and a single-line Use when description");
}
const program = ts.createProgram(["dist/index.d.ts"], {
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();
const entry = program.getSourceFile("dist/index.d.ts");
if (!entry)
  throw new Error("Build the package before checking its published skill");
const symbols = checker.getExportsOfModule(checker.getSymbolAtLocation(entry));
const names = new Set(symbols.map((symbol) => symbol.name));
const componentNames = new Set(
  symbols
    .filter((symbol) => {
      if (!/^Vd[A-Z]/.test(symbol.name)) return false;
      const resolved =
        symbol.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(symbol)
          : symbol;
      return (
        (resolved.flags &
          (ts.SymbolFlags.Value |
            ts.SymbolFlags.BlockScopedVariable |
            ts.SymbolFlags.FunctionScopedVariable |
            ts.SymbolFlags.Function |
            ts.SymbolFlags.Class)) !==
        0
      );
    })
    .map((symbol) => symbol.name),
);
for (const match of skill.matchAll(/`(Vd\w+|use[A-Z]\w*)(?:\(\))?`/g)) {
  if (!names.has(match[1]))
    throw new Error(`Unknown skill export: ${match[1]}`);
}
for (const name of componentNames) {
  if (!skill.includes(`\`${name}\``))
    throw new Error(`Missing skill component: ${name}`);
}
if (!manifest.files.includes("skills")) {
  throw new Error('package.json "files" must include "skills"');
}
for (const match of readFileSync("dist/index.d.ts", "utf8").matchAll(
  /composables\/(use\w+)/g,
)) {
  if (!skill.includes(`\`${match[1]}.ts\``))
    throw new Error(`Missing skill module in SKILL.md: ${match[1]}.ts`);
}
for (const match of skill.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
  const file = match[1].split("#")[0];
  if (!file || /^https?:/.test(file)) continue;
  if (!existsSync(file)) throw new Error(`Broken skill link: ${file}`);
  if (
    !manifest.files.some(
      (entry) =>
        file === entry || file.startsWith(`${entry.replace(/\/$/, "")}/`),
    )
  ) {
    throw new Error(`Skill link is not published: ${file}`);
  }
}
const toKebab = (name) =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const expectedComponents = new Set([...componentNames].map(toKebab));
const expectedComposables = new Set(
  [
    ...readFileSync("dist/index.d.ts", "utf8").matchAll(
      /composables\/(use\w+)/g,
    ),
  ].map((m) => toKebab(m[1])),
);
const verifySkillDir = (dir, expectedSet) => {
  const fullDir = resolve("skills", dir);
  if (!existsSync(fullDir))
    throw new Error(`Missing skills directory: skills/${dir}`);
  const actual = readdirSync(fullDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
  const actualSet = new Set(actual);
  for (const slug of expectedSet) {
    if (!actualSet.has(slug)) {
      throw new Error(`Missing granular skill file: skills/${dir}/${slug}.md`);
    }
  }
  for (const slug of actualSet) {
    if (!expectedSet.has(slug)) {
      throw new Error(`Orphan granular skill file: skills/${dir}/${slug}.md`);
    }
    const path = resolve(fullDir, `${slug}.md`);
    const body = readFileSync(path, "utf8");
    if (
      !/^---\nname: [^\n]+\nexport: [^\n]+\ndocs: https:\/\/[^\n]+\n---/.test(
        body,
      )
    ) {
      throw new Error(`Invalid frontmatter in skills/${dir}/${slug}.md`);
    }
    if (/\bTODO\b/.test(body)) {
      throw new Error(`Remaining TODO marker in skills/${dir}/${slug}.md`);
    }
    if (!/## Usage & gotchas\n+[^\n#]/.test(body)) {
      throw new Error(
        `Missing or empty "## Usage & gotchas" in skills/${dir}/${slug}.md`,
      );
    }
    if (!/## Minimal example\n+```/.test(body)) {
      throw new Error(
        `Missing or empty "## Minimal example" in skills/${dir}/${slug}.md`,
      );
    }
  }
};
verifySkillDir("components", expectedComponents);
verifySkillDir("composables", expectedComposables);
const genCheck = spawnSync(
  process.execPath,
  [resolve("scripts/generate-skills.mjs"), "--check"],
  { stdio: "inherit" },
);
if (genCheck.status !== 0) {
  throw new Error("Granular skill API blocks are out of date");
}
for (const filename of readdirSync("recipes").filter((name) =>
  name.endsWith(".vue"),
)) {
  const path = resolve("recipes", filename);
  const source = readFileSync(path, "utf8");
  const { descriptor, errors } = parse(source, { filename: path });
  if (errors.length) throw new Error(String(errors));
  compileScript(descriptor, { id: filename, inlineTemplate: true });
  for (const match of source.matchAll(
    /(?:from\s+|import\s*)['"](@vanduo-oss\/[^'"]+)['"]/g,
  ))
    require.resolve(match[1]);
}
const typed = spawnSync(
  process.execPath,
  [
    require.resolve("vue-tsc/bin/vue-tsc.js"),
    "--noEmit",
    "-p",
    "tsconfig.recipes.json",
  ],
  { stdio: "inherit" },
);
if (typed.status !== 0) throw new Error("Recipe typecheck failed");
process.stdout.write(
  `${manifest.name}: published skill links, typed recipes, API inventory, and package imports verified.\n`,
);
