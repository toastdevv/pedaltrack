import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Third-party @react-bits registry components use imperative ref-sync & R3F patterns
  {
    files: [
      "components/CardNav.tsx",
      "components/CurvedLoop.tsx",
      "components/FluidGlass.tsx",
      "components/Masonry.tsx",
      "components/ModelViewer.tsx",
      "components/ReflectiveCard.tsx",
      "components/ShapeGrid.tsx",
      "components/SpecularButton.tsx",
      "components/StrokeText.tsx",
    ],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
      "react-hooks/preserve-manual-memoization": "off",
      "@next/next/no-img-element": "off",
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },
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
