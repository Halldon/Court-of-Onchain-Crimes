import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { execFileSync } from "node:child_process";

const files = execFileSync("git", ["ls-files", "--others", "--cached", "--exclude-standard"], {
  encoding: "utf8",
})
  .split("\n")
  .filter((file) => /\.(ts|tsx|js|mjs|md|css|json|example)$/.test(file));

const failures: string[] = [];
const debuggerPattern = /(^|[^\w-])debugger([^\w-]|$)/;
const conflictPatterns = ["<<<<<<<", "=======", ">>>>>>>"];

for (const file of files) {
  if (!file || file === "scripts/lint.ts" || file.includes("node_modules/") || file.includes(".next/")) continue;
  const text = readFileSync(file, "utf8");
  if (debuggerPattern.test(text)) failures.push(`${file}: contains debugger statement`);
  if (conflictPatterns.some((pattern) => text.includes(pattern))) failures.push(`${file}: contains conflict marker`);
  if (file === ".env.example" && /(sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{20,})/.test(text)) {
    failures.push(`${file}: appears to contain a real secret`);
  }
}

if (failures.length > 0) {
  console.error(failures.map((failure) => `- ${relative(process.cwd(), failure)}`).join("\n"));
  process.exit(1);
}

console.log(`Lint passed across ${files.length} tracked/untracked source files.`);
