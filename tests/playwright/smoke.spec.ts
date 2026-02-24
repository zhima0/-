import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("playwright chain smoke check", async () => {
  const readme = await readFile("d:/sososososo/README.md", "utf8");
  expect(readme).toContain("Quick Start");
});
