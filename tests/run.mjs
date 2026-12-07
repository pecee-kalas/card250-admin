import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const outputDirectory = mkdtempSync(join(tmpdir(), "card250-admin-tests-"));
const compile = spawnSync(
  process.execPath,
  [
    "node_modules/typescript/bin/tsc",
    "src/apiClient.ts",
    "--target",
    "ES2022",
    "--module",
    "ESNext",
    "--lib",
    "ES2022,DOM",
    "--skipLibCheck",
    "--ignoreConfig",
    "--outDir",
    outputDirectory,
  ],
  { stdio: "inherit" },
);

try {
  if (compile.status !== 0) {
    process.exitCode = compile.status ?? 1;
  } else {
    writeFileSync(
      join(outputDirectory, "package.json"),
      JSON.stringify({ type: "module" }),
    );
    const tests = spawnSync(
      process.execPath,
      ["--test", "tests/apiClient.test.mjs"],
      {
        stdio: "inherit",
        env: {
          ...process.env,
          ADMIN_API_CLIENT_MODULE: join(outputDirectory, "apiClient.js"),
        },
      },
    );
    process.exitCode = tests.status ?? 1;
  }
} finally {
  rmSync(outputDirectory, { recursive: true, force: true });
}
