import { spawnSync } from "node:child_process";
import { cp, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const THEME_NAME = "TheBensage bridge";

function fail(message: string): never {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

const store = process.env.SHOPIFY_STORE_DOMAIN?.trim()
  .replace(/^https?:\/\//, "")
  .replace(/\/+$/, "");
const home = process.env.SHOPIFY_THEME_HOME_URL?.trim().replace(/\/+$/, "");
if (!store) fail("Set SHOPIFY_STORE_DOMAIN in .env.local.");
if (!home || !/^https?:\/\//.test(home)) {
  fail(
    "Set SHOPIFY_THEME_HOME_URL in .env.local to the live site, e.g. https://shopify.example.com.",
  );
}

function shopify(args: string[], json = false): unknown {
  const cli = path.resolve("node_modules/@shopify/cli/bin/run.js");
  const all = [cli, ...args, "--store", store!, ...(json ? ["--json"] : [])];
  const result = spawnSync(process.execPath, all, {
    encoding: "utf8",
    stdio: json ? ["inherit", "pipe", "inherit"] : "inherit",
  });
  if (result.status !== 0) fail(`npx shopify ${args.join(" ")} failed.`);
  if (!json) return undefined;
  const start = result.stdout.indexOf("{");
  return JSON.parse(result.stdout.slice(start));
}

type Theme = { id: string | number; name: string; role: string };

const dir = await mkdtemp(path.join(tmpdir(), "shop-theme-"));
try {
  await cp(path.resolve(import.meta.dirname, "../theme"), dir, { recursive: true });
  await writeFile(
    path.join(dir, "config/settings_data.json"),
    JSON.stringify({ current: { home_url: home } }, null, 2),
  );

  const { themes } = shopify(["theme", "list"], true) as { themes: Theme[] };
  let theme = themes.find((t) => t.name === THEME_NAME);
  if (theme) {
    console.log(`Updating "${THEME_NAME}" (${theme.id})…`);
    shopify([
      "theme",
      "push",
      "--path",
      dir,
      "--theme",
      String(theme.id),
      "--allow-live",
      "--nodelete",
    ]);
  } else {
    console.log(`Creating "${THEME_NAME}"…`);
    shopify(["theme", "push", "--path", dir, "--unpublished", "--theme", THEME_NAME]);
    const after = shopify(["theme", "list"], true) as { themes: Theme[] };
    theme = after.themes.find((t) => t.name === THEME_NAME);
    if (!theme) fail(`"${THEME_NAME}" didn't appear after the upload.`);
  }
  if (theme.role !== "live") {
    shopify(["theme", "publish", "--theme", String(theme.id), "--force"]);
  }
  console.log(`\n✔ "${THEME_NAME}" is the live theme; visitors go back to ${home}.`);
} finally {
  await rm(dir, { recursive: true, force: true });
}
