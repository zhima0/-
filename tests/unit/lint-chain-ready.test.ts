import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

type TsConfig = {
  compilerOptions?: Record<string, unknown>;
};

test("tsconfig and key source files are lint-chain ready", async () => {
  const tsconfigText = await readFile("d:/sososososo/tsconfig.json", "utf8");
  const tsconfig = JSON.parse(tsconfigText) as TsConfig;

  assert.equal(tsconfig.compilerOptions?.allowImportingTsExtensions, true);

  const pageText = await readFile("d:/sososososo/src/app/page.tsx", "utf8");
  assert.equal(pageText.includes("function isInsectAnalysis"), true);

  const demoModeText = await readFile("d:/sososososo/src/lib/demo/mode.ts", "utf8");
  assert.equal(demoModeText.includes("Record<string, string | undefined>"), true);
});
