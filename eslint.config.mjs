import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * The layers, lowest first. Each may import only from the layers below it,
 * so the world engine and the learn engine never depend on the UI, and the
 * UI is only ever a view of them.
 */
const LAYERS = [
  { name: "lib", files: ["src/lib/**"], why: "lib is the maths: plain functions with no app in them." },
  { name: "engine", files: ["src/engine/**"], why: "The world engine sits on lib alone, with no React." },
  { name: "learn", files: ["src/learn/**"], why: "The learn engine sits on the world engine, with no React." },
  { name: "content", files: ["src/content/**"], why: "Content is written with the engines, not the UI." },
  {
    name: "ui",
    files: ["src/components/**", "src/hooks/**", "src/features/**"],
    why: "The UI is a view of the engines; the app shell composes it.",
  },
];
const PATHS = { engine: "@/engine", learn: "@/learn", content: "@/content", ui: ["@/components", "@/hooks", "@/features"] };
const above = (index) => [
  ...LAYERS.slice(index + 1).flatMap((layer) => [PATHS[layer.name]].flat()),
  "@/app",
];

const layerRules = LAYERS.map((layer, index) => ({
  files: layer.files.map((glob) => glob + "/*.{ts,tsx}").concat(layer.files),
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          { group: above(index).flatMap((p) => [p, `${p}/**`]), message: layer.why },
          // Below the UI, React may appear only in types (ReactNode, for content written as JSX).
          ...(index < 4
            ? [{ group: ["react", "react-dom", "react/*"], allowTypeImports: true, message: layer.why }]
            : []),
        ],
      },
    ],
  },
}));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...layerRules,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
