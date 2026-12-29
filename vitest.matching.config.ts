import { defineConfig } from "vitest/config";
import base from "./vite.config.ts";

// The unit half of the matching harness: checks that hold this repo to the
// captured Webflow reference (its hover rules, icons, seed and form). Run on
// demand with `pnpm test:matching`, never in CI: the site launched, so a design
// change is allowed to leave the reference behind.
export default defineConfig({
  ...base,
  test: { ...base.test, include: ["matching/unit/**/*.test.ts"] },
});
