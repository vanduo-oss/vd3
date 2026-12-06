#!/usr/bin/env node
/**
 * Generates and checks per-export agent skill files under `skills/`.
 *
 * Uses TypeScript's compiler API against built `dist/` declarations (zero new
 * dependencies) to keep `<!-- api:begin (generated — do not edit) -->` blocks
 * synchronized while preserving hand-written `## Usage & gotchas` sections.
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import ts from "typescript";

const root = process.cwd();
const dtsPath = resolve(root, "dist", "index.d.ts");
const checkOnly = process.argv.includes("--check");

if (!existsSync(dtsPath)) {
  throw new Error("dist/index.d.ts missing — run `pnpm run build` first.");
}

const API_BEGIN = "<!-- api:begin (generated — do not edit) -->";
const API_END = "<!-- api:end -->";
const DOCS_BASE = "https://vd3.vanduo.dev";

const COMPONENT_DOCS_OVERRIDE = {
  VdBox: "/components/primitives.md",
  VdCenter: "/components/primitives.md",
  VdCover: "/components/primitives.md",
  VdFrame: "/components/primitives.md",
  VdInline: "/components/primitives.md",
  VdStack: "/components/primitives.md",
  VdSwitcher: "/components/primitives.md",
  VdGoldenSection: "/core/golden-sections.md",
  VdGoldenBento: "/core/golden-sections.md",
  VdIcon: "/core/icons.md",
  VdEmptyState: "/components/table.md",
  VdDataTable: "/components/table.md",
  VdDockItem: "/components/dock.md",
  VdTreeNode: "/components/tree.md",
  VdToastContainer: "/components/toast.md",
  VdTransition: "/core/motion.md",
  VdExpandTransition: "/core/motion.md",
  VdButtonGroup: "/components/button-groups.md",
  VdCheckbox: "/components/forms.md",
  VdCheckboxGroup: "/components/forms.md",
  VdCustomSelect: "/components/forms.md",
  VdInput: "/components/forms.md",
  VdOtpInput: "/components/forms.md",
  VdRadioGroup: "/components/forms.md",
  VdSelect: "/components/forms.md",
  VdAuthCard: "/components/login.md",
  VdForgotPassword: "/components/login.md",
  VdSignUp: "/components/login.md",
  VdImageBox: "/media/image-box.md",
  VdChat: "/components/chat.md",
  VdChatAttachment: "/components/chat.md",
  VdChatMessage: "/components/chat.md",
  VdChatMessages: "/components/chat.md",
  VdChatPalette: "/components/chat.md",
  VdChatPrompt: "/components/chat.md",
  VdChatPromptSubmit: "/components/chat.md",
  VdChatReasoning: "/components/chat.md",
  VdChatShimmer: "/components/chat.md",
  VdChatTool: "/components/chat.md",
  VdChatTyping: "/components/chat.md",
  VdMarkdown: "/components/chat.md",
};

const COMPOSABLE_DOCS_OVERRIDE = {
  useAffix: "/guides/vd3-ecosystem.md",
  useClickOutside: "/guides/vd3-ecosystem.md",
  useDatepicker: "/components/datepicker.md",
  useDocSearch: "/components/doc-search.md",
  useDockBrandSpin: "/components/dock.md",
  useDockOrientation: "/components/dock.md",
  useDraggable: "/interactive/draggable.md",
  useDropdown: "/components/dropdown.md",
  useFlexDeck: "/components/flex-deck.md",
  useFlow: "/components/flow.md",
  useFocusTrap: "/guides/accessibility.md",
  useGlass: "/effects/glass.md",
  useGlobalSearch: "/components/global-search.md",
  useGrid: "/core/grid-system.md",
  useIconPack: "/core/icons.md",
  useImageBox: "/media/image-box.md",
  useKeyboardNav: "/guides/accessibility.md",
  useLazyLoad: "/guides/lazy-loading.md",
  useMorph: "/effects/morph.md",
  useMorphBadges: "/effects/morph.md",
  useMotion: "/core/motion.md",
  useNavbarGlassScroll: "/components/navbar.md",
  useParallax: "/effects/parallax.md",
  usePopover: "/components/popover.md",
  useRipple: "/components/ripple.md",
  useScrollspy: "/components/scrollspy.md",
  useSearch: "/interactive/search.md",
  useSidenav: "/components/sidenav.md",
  useSlider: "/components/slider.md",
  useSpotlight: "/components/spotlight.md",
  useStepper: "/components/stepper.md",
  useSuggest: "/components/autocomplete.md",
  useSurface: "/effects/surfaces.md",
  useTableState: "/components/table.md",
  useTabs: "/components/tabs.md",
  useTheme: "/guides/theme-customizer.md",
  useThemeBridge: "/guides/theme-customizer.md",
  useThemeFavicon: "/guides/theme-customizer.md",
  useTimeline: "/components/timeline.md",
  useTimepicker: "/components/timepicker.md",
  useToast: "/components/toast.md",
  useTooltips: "/components/tooltip.md",
  useValidate: "/components/form-validation.md",
  useWaterField: "/effects/water-field.md",
  useWaypoint: "/guides/vd3-ecosystem.md",
  useChat: "/components/chat.md",
  useChatWindow: "/components/chat.md",
};

function toKebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

function escapeCell(text) {
  return String(text ?? "")
    .replace(/\s+/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

function docComment(symbol, checker) {
  return escapeCell(
    ts.displayPartsToString(symbol.getDocumentationComment(checker)),
  );
}

function componentDocsUrl(name) {
  if (COMPONENT_DOCS_OVERRIDE[name]) {
    return `${DOCS_BASE}${COMPONENT_DOCS_OVERRIDE[name]}`;
  }
  const slug = toKebab(name.replace(/^Vd/, ""));
  return `${DOCS_BASE}/components/${slug}.md`;
}

function composableDocsUrl(name) {
  if (COMPOSABLE_DOCS_OVERRIDE[name]) {
    return `${DOCS_BASE}${COMPOSABLE_DOCS_OVERRIDE[name]}`;
  }
  return `${DOCS_BASE}/guides/vd3-ecosystem.md`;
}

// Parse dist/index.d.ts for runtime component exports and composable modules
const dtsSource = readFileSync(dtsPath, "utf8");
const components = [];
for (const m of dtsSource.matchAll(
  /export\s+\{\s*default\s+as\s+(Vd\w+)\s*\}\s+from\s+"([^"]+)"/g,
)) {
  const name = m[1];
  const rel = m[2].replace(/^\.\//, "");
  const dtsFile = resolve(root, "dist", `${rel}.d.ts`);
  components.push({ name, rel, dtsFile, skillName: toKebab(name) });
}

const composablesSeen = new Set();
const composables = [];
for (const m of dtsSource.matchAll(
  /export\s+\*\s+from\s+"\.\/(composables\/(use\w+))"/g,
)) {
  const modName = m[2];
  if (composablesSeen.has(modName)) continue;
  composablesSeen.add(modName);
  const dtsFile = resolve(root, "dist", `${m[1]}.d.ts`);
  composables.push({ name: modName, dtsFile, skillName: toKebab(modName) });
}

const programFiles = [
  dtsPath,
  ...components.map((c) => c.dtsFile),
  ...composables.map((c) => c.dtsFile),
].filter((p) => existsSync(p));

const program = ts.createProgram(programFiles, {
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();

function findDefineComponentNode(sf) {
  let found = null;
  function visit(node) {
    if (found) return;
    if (
      ts.isImportTypeNode(node) &&
      node.typeArguments &&
      node.typeArguments.length >= 8 &&
      node.qualifier?.getText(sf) === "DefineComponent"
    ) {
      found = node;
      return;
    }
    if (
      ts.isTypeReferenceNode(node) &&
      node.typeArguments &&
      node.typeArguments.length >= 8
    ) {
      const text = node.typeName.getText(sf);
      if (text === "DefineComponent" || text.endsWith(".DefineComponent")) {
        found = node;
        return;
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return found;
}

function findWithSlotsNode(sf) {
  let found = null;
  function visit(node) {
    if (found) return;
    if (
      ts.isTypeReferenceNode(node) &&
      node.typeArguments &&
      node.typeArguments.length >= 2 &&
      node.typeName.getText(sf) === "__VLS_WithSlots"
    ) {
      found = node.typeArguments[1];
      return;
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return found;
}

function formatType(type) {
  return checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
}

function renderComponentApi(comp) {
  const sf = program.getSourceFile(comp.dtsFile);
  if (!sf) {
    throw new Error(
      `Missing declaration file for ${comp.name}: ${comp.dtsFile}`,
    );
  }

  const lines = [
    `# ${comp.name}`,
    "",
    `\`import { ${comp.name} } from "@vanduo-oss/vd3";\``,
    "",
  ];

  const defineNode = findDefineComponentNode(sf);
  const withSlotsArg = findWithSlotsNode(sf);
  const sfSym = checker.getSymbolAtLocation(sf);
  const exports = sfSym ? checker.getExportsOfModule(sfSym) : [];
  const defaultSym = exports.find((s) => s.name === "default");

  let props = [];
  let emits = [];
  let slots = [];
  let exposed = [];

  if (defineNode) {
    const propsArg = defineNode.typeArguments[0];
    const exposedArg = defineNode.typeArguments[1];
    const emitsArg = defineNode.typeArguments[7];

    const propsType = checker.getTypeFromTypeNode(propsArg);
    for (const sym of propsType.getProperties()) {
      if (sym.name.startsWith("$")) continue;
      const optional = Boolean(sym.flags & ts.SymbolFlags.Optional);
      const propType = checker.getTypeOfSymbolAtLocation(sym, sf);
      props.push({
        name: sym.name,
        type: formatType(propType),
        required: optional ? "No" : "Yes",
        desc: docComment(sym, checker),
      });
    }

    const emitsType = checker.getTypeFromTypeNode(emitsArg);
    for (const sym of emitsType.getProperties()) {
      const emitType = checker.getTypeOfSymbolAtLocation(sym, sf);
      const sigs = emitType.getCallSignatures();
      const payload = sigs.length
        ? sigs[0]
            .getParameters()
            .map((p) => {
              const pType = checker.getTypeOfSymbolAtLocation(p, sf);
              return `${p.name}: ${formatType(pType)}`;
            })
            .join(", ")
        : formatType(emitType);
      emits.push({ name: sym.name, payload });
    }

    const exposedType = checker.getTypeFromTypeNode(exposedArg);
    for (const sym of exposedType.getProperties()) {
      const mType = checker.getTypeOfSymbolAtLocation(sym, sf);
      exposed.push({
        name: sym.name,
        type: formatType(mType),
        desc: docComment(sym, checker),
      });
    }

    if (withSlotsArg) {
      const slotsType = checker.getTypeFromTypeNode(withSlotsArg);
      for (const sym of slotsType.getProperties()) {
        const sType = checker.getTypeOfSymbolAtLocation(sym, sf);
        slots.push({ name: sym.name, type: formatType(sType) });
      }
      for (const idx of checker.getIndexInfosOfType(slotsType)) {
        const keyStr = formatType(idx.keyType);
        if (keyStr === "string" || keyStr === "number") continue;
        slots.push({
          name: `[${keyStr}]`,
          type: formatType(idx.type),
        });
      }
    }
  } else if (defaultSym) {
    // Generic Vue SFC (`<script setup generic="...">`): inspect __VLS_setup parameter
    const dType = checker.getTypeOfSymbolAtLocation(defaultSym, sf);
    const callSigs = dType.getCallSignatures();
    const setupParam = callSigs[0]?.getParameters()[3];
    if (setupParam) {
      const setupPromiseType = checker.getNonNullableType(
        checker.getTypeOfSymbolAtLocation(setupParam, sf),
      );
      const setupType = checker.getAwaitedType(setupPromiseType);
      if (setupType) {
        const propsSym = setupType.getProperty("props");
        if (propsSym) {
          const propsObj = checker.getTypeOfSymbolAtLocation(propsSym, sf);
          for (const sym of propsObj.getProperties()) {
            const declFile =
              sym.valueDeclaration?.getSourceFile()?.fileName ??
              sym.declarations?.[0]?.getSourceFile()?.fileName ??
              "";
            if (!declFile || declFile.includes("node_modules")) continue;
            if (/^on[A-Z]/.test(sym.name)) continue;
            const optional = Boolean(sym.flags & ts.SymbolFlags.Optional);
            const propType = checker.getTypeOfSymbolAtLocation(sym, sf);
            props.push({
              name: sym.name,
              type: formatType(propType),
              required: optional ? "No" : "Yes",
              desc: docComment(sym, checker),
            });
          }
        }
        const emitSym = setupType.getProperty("emit");
        if (emitSym) {
          const emitType = checker.getTypeOfSymbolAtLocation(emitSym, sf);
          for (const sig of emitType.getCallSignatures()) {
            const params = sig.getParameters();
            if (!params.length) continue;
            const evType = checker.getTypeOfSymbolAtLocation(params[0], sf);
            const evName = evType.isStringLiteral()
              ? evType.value
              : formatType(evType);
            const payload = params
              .slice(1)
              .map((p) => {
                const pt = checker.getTypeOfSymbolAtLocation(p, sf);
                return `${p.name}: ${formatType(pt)}`;
              })
              .join(", ");
            emits.push({ name: evName, payload });
          }
        }
        const slotsSym = setupType.getProperty("slots");
        if (slotsSym) {
          const slotsType = checker.getTypeOfSymbolAtLocation(slotsSym, sf);
          for (const sym of slotsType.getProperties()) {
            const sType = checker.getTypeOfSymbolAtLocation(sym, sf);
            slots.push({ name: sym.name, type: formatType(sType) });
          }
        }
        const exposeSym = setupType.getProperty("expose");
        if (exposeSym) {
          const exposeFnType = checker.getTypeOfSymbolAtLocation(exposeSym, sf);
          const exposedArg = exposeFnType
            .getCallSignatures()[0]
            ?.getParameters()[0];
          if (exposedArg) {
            const exType = checker.getTypeOfSymbolAtLocation(exposedArg, sf);
            for (const sym of exType.getProperties()) {
              const mType = checker.getTypeOfSymbolAtLocation(sym, sf);
              exposed.push({
                name: sym.name,
                type: formatType(mType),
                desc: docComment(sym, checker),
              });
            }
          }
        }
      }
    }
  }

  lines.push("## Props", "");
  if (props.length) {
    lines.push(
      "| Prop | Type | Required | Description |",
      "| --- | --- | --- | --- |",
    );
    for (const p of props) {
      lines.push(
        `| \`${escapeCell(p.name)}\` | \`${escapeCell(p.type)}\` | ${p.required} | ${p.desc || "—"} |`,
      );
    }
  } else {
    lines.push("None.");
  }

  lines.push("", "## Emits", "");
  if (emits.length) {
    lines.push("| Event | Payload |", "| --- | --- |");
    for (const e of emits) {
      lines.push(
        `| \`${escapeCell(e.name)}\` | \`${escapeCell(e.payload || "—")}\` |`,
      );
    }
  } else {
    lines.push("None.");
  }

  lines.push("", "## Slots", "");
  if (slots.length) {
    lines.push("| Slot | Signature |", "| --- | --- |");
    for (const s of slots) {
      lines.push(`| \`${escapeCell(s.name)}\` | \`${escapeCell(s.type)}\` |`);
    }
  } else {
    lines.push("None.");
  }

  if (exposed.length) {
    lines.push("", "## Exposed", "");
    lines.push("| Member | Signature | Description |", "| --- | --- | --- |");
    for (const m of exposed) {
      lines.push(
        `| \`${escapeCell(m.name)}\` | \`${escapeCell(m.type)}\` | ${m.desc || "—"} |`,
      );
    }
  }

  const helperTypes = exports.filter(
    (s) => s.name !== "default" && !/^__VLS_/.test(s.name),
  );
  if (helperTypes.length) {
    lines.push("", "## Exported Types", "");
    for (const sym of helperTypes) {
      const t = checker.getDeclaredTypeOfSymbol(sym);
      lines.push(`- \`${sym.name}\`: \`${escapeCell(formatType(t))}\``);
    }
  }

  return lines.join("\n");
}

function renderComposableApi(comp) {
  const sf = program.getSourceFile(comp.dtsFile);
  if (!sf) {
    throw new Error(
      `Missing declaration file for ${comp.name}: ${comp.dtsFile}`,
    );
  }

  const sfSym = checker.getSymbolAtLocation(sf);
  const exports = sfSym ? checker.getExportsOfModule(sfSym) : [];

  const values = [];
  const types = [];

  for (const sym of exports) {
    const resolved =
      sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
    const isValue = Boolean(
      resolved.flags &
      (ts.SymbolFlags.Function |
        ts.SymbolFlags.Variable |
        ts.SymbolFlags.Class |
        ts.SymbolFlags.Enum),
    );
    if (isValue) {
      const t = checker.getTypeOfSymbolAtLocation(sym, sf);
      values.push({
        name: sym.name,
        type: formatType(t),
        desc: docComment(sym, checker),
      });
    } else {
      const t = checker.getDeclaredTypeOfSymbol(sym);
      types.push({
        name: sym.name,
        type: formatType(t),
        desc: docComment(sym, checker),
      });
    }
  }

  const lines = [
    `# ${comp.name}`,
    "",
    `Module: \`src/composables/${comp.name}.ts\` (re-exported from \`@vanduo-oss/vd3\`).`,
    "",
    "## Exports",
    "",
  ];

  if (values.length) {
    lines.push("| Export | Type | Description |", "| --- | --- | --- |");
    for (const v of values) {
      lines.push(
        `| \`${escapeCell(v.name)}\` | \`${escapeCell(v.type)}\` | ${v.desc || "—"} |`,
      );
    }
  } else {
    lines.push("Type-only module (no runtime value exports).");
  }

  if (types.length) {
    lines.push("", "## Types", "");
    for (const t of types) {
      lines.push(
        `- \`${t.name}\`: \`${escapeCell(t.type)}\`${t.desc ? ` — ${t.desc}` : ""}`,
      );
    }
  }

  return lines.join("\n");
}

function buildFileContent(frontmatter, apiBody, existingTail) {
  const tail =
    existingTail ??
    [
      "",
      "## Usage & gotchas",
      "",
      "TODO: Add usage and gotchas.",
      "",
      "## Minimal example",
      "",
      "```vue",
      "<!-- TODO -->",
      "```",
      "",
    ].join("\n");

  return [
    "---",
    `name: ${frontmatter.name}`,
    `export: ${frontmatter.export}`,
    `docs: ${frontmatter.docs}`,
    "---",
    "",
    API_BEGIN,
    apiBody.trimEnd(),
    API_END,
    "",
    tail.replace(/^\n+/, ""),
  ].join("\n");
}

function extractTail(existing) {
  const endIdx = existing.indexOf(API_END);
  if (endIdx === -1) return null;
  return existing.slice(endIdx + API_END.length);
}

const drift = [];
const expectedFiles = new Set();

for (const comp of components) {
  const filePath = resolve(
    root,
    "skills",
    "components",
    `${comp.skillName}.md`,
  );
  expectedFiles.add(filePath);
  const apiBody = renderComponentApi(comp);
  const fm = {
    name: comp.skillName,
    export: comp.name,
    docs: componentDocsUrl(comp.name),
  };

  if (checkOnly) {
    if (!existsSync(filePath)) {
      drift.push(`Missing component skill file: ${filePath}`);
      continue;
    }
    const existing = readFileSync(filePath, "utf8");
    const expected = buildFileContent(fm, apiBody, extractTail(existing));
    if (existing !== expected) {
      drift.push(`Stale API block in ${filePath}`);
    }
  } else {
    mkdirSync(dirname(filePath), { recursive: true });
    const existing = existsSync(filePath)
      ? readFileSync(filePath, "utf8")
      : null;
    const next = buildFileContent(
      fm,
      apiBody,
      existing ? extractTail(existing) : null,
    );
    writeFileSync(filePath, next, "utf8");
  }
}

for (const mod of composables) {
  const filePath = resolve(
    root,
    "skills",
    "composables",
    `${mod.skillName}.md`,
  );
  expectedFiles.add(filePath);
  const apiBody = renderComposableApi(mod);
  const fm = {
    name: mod.skillName,
    export: mod.name,
    docs: composableDocsUrl(mod.name),
  };

  if (checkOnly) {
    if (!existsSync(filePath)) {
      drift.push(`Missing composable skill file: ${filePath}`);
      continue;
    }
    const existing = readFileSync(filePath, "utf8");
    const expected = buildFileContent(fm, apiBody, extractTail(existing));
    if (existing !== expected) {
      drift.push(`Stale API block in ${filePath}`);
    }
  } else {
    mkdirSync(dirname(filePath), { recursive: true });
    const existing = existsSync(filePath)
      ? readFileSync(filePath, "utf8")
      : null;
    const next = buildFileContent(
      fm,
      apiBody,
      existing ? extractTail(existing) : null,
    );
    writeFileSync(filePath, next, "utf8");
  }
}

if (checkOnly) {
  for (const dirName of ["components", "composables"]) {
    const dir = resolve(root, "skills", dirName);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir)) {
      const full = join(dir, file);
      if (!expectedFiles.has(full)) {
        drift.push(`Orphan skill file: ${full}`);
      }
    }
  }
  if (drift.length) {
    throw new Error(
      `Skill generation drift detected (${drift.length} issue(s)):\n  ${drift.join("\n  ")}`,
    );
  }
  process.stdout.write(
    `skills:check OK (${components.length} components, ${composables.length} composables).\n`,
  );
} else {
  process.stdout.write(
    `Generated ${components.length} component skills and ${composables.length} composable skills.\n`,
  );
}
