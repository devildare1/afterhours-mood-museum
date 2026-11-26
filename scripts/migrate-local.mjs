/** Apply tracked migrations to local D1 only. Never deploys or touches hosted data. */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
const root = process.cwd();
let config;
try {
  config = JSON.parse(
    await readFile(resolve(root, "dist/server/wrangler.json"), "utf8"),
  );
} catch {
  console.error("Build first: npm run build");
  process.exit(1);
}
config.d1_databases = config.d1_databases.map((db) => ({
  ...db,
  migrations_dir: resolve(root, "drizzle"),
}));
await mkdir(resolve(root, ".sites-runtime"), { recursive: true });
const configPath = resolve(root, ".sites-runtime/afterhours-migrations.json");
await writeFile(
  configPath,
  JSON.stringify(
    {
      name: config.name,
      compatibility_date: config.compatibility_date,
      d1_databases: config.d1_databases,
    },
    null,
    2,
  ),
);
const custom = process.argv.indexOf("--persist-to");
const persist = custom >= 0 ? process.argv[custom + 1] : ".wrangler/state";
if (!persist) throw new Error("--persist-to requires a local path");
const result = spawnSync(
  process.execPath,
  [
    "--import",
    "./scripts/sites-env.mjs",
    "./node_modules/wrangler/bin/wrangler.js",
    "d1",
    "migrations",
    "apply",
    "DB",
    "--local",
    "--config",
    configPath,
    "--persist-to",
    resolve(root, persist),
  ],
  { stdio: "inherit", env: { ...process.env, CI: "1" } },
);
process.exit(result.status ?? 1);
