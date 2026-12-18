import type { BunPlugin } from "bun";
import { relative, dirname, basename } from "node:path";

const ignoreNodeBuiltins: BunPlugin = {
  name: "ignore-node-builtins",
  setup(build) {
    // Match "node:fs", "fs", "path", "crypto", etc.
    //build.onResolve({ filter: /^(node:)?(fs|path|os|crypto|child_process|stream|util|http|https|net|tls|zlib)$/ }, (args) => {
    build.onResolve({ filter: /^(node:)?(module)$/ }, (args) => {
      return { path: args.path, namespace: "ignore-node" };
    });

    // Return an empty module for any matched Node built-in
    build.onLoad({ filter: /.*/, namespace: "ignore-node" }, () => {
      return {
        contents: "export default {};",
        loader: "js",
      };
    });
  },
};

const shouldMinify = Bun.argv.includes("--minify");

// Creates a new array without "--minify" (also non-mutating)
const remainingArgs = Bun.argv.filter((arg) => arg !== "--minify");


// Grab CLI arguments after `bun run build.ts`, fallback to default
const patterns = remainingArgs.slice(2);
if (patterns.length === 0) {
  console.error("No pattern");
  process.exit(1);
}

// Expand all glob patterns into matching file paths
const entrypoints: string[] = patterns.flatMap((pattern) =>
  Array.from(new Bun.Glob(pattern).scanSync({ dot: false }))
);

if (entrypoints.length === 0) {
  console.error("No files matched:", patterns.join(", "));
  process.exit(1);
}

const start = performance.now();
const result = await Bun.build({
  entrypoints, // Your entry file that imports the minified JS
  outdir: "assets/front-js",
  target: "browser",
  plugins: [ignoreNodeBuiltins],
  minify: shouldMinify,
  sourcemap: "linked",
});

const elapsedMs = Math.round(performance.now() - start);

if (!result.success) {
  for (const log of result.logs) {
    console.error(log);
  }
  process.exit(1);
}

// Color helpers (automatically respects NO_COLOR / non-TTY if needed)
const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const style = (code: string, text: string) =>
  useColor ? `\x1b[${code}m${text}\x1b[0m` : text;

const dim = (t: string) => style("2", t);
const bold = (t: string) => style("1", t);
const green = (t: string) => style("32", t);
const blue = (t: string) => style("34", t);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(2)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

// 1. Summary line: dim text with bold numbers
const moduleCount = Object.keys(result.metafile?.inputs ?? {}).length + 1;
const unit = moduleCount === 1 ? "module" : "modules";
console.log(
  `${green(dim("bundled"))} ${green(bold(String(moduleCount)))} ${green(dim(unit))} ${green(dim("in"))} ${green(bold(`${elapsedMs}ms`))}\n`
);

// 2. Output table: calculate padding using plain strings first
const rows = result.outputs.map((artifact) => {
  const relPath = relative(process.cwd(), artifact.path);
  return {
    relPath,
    dir: dirname(relPath),
    file: basename(relPath),
    size: formatBytes(artifact.size),
  };
});

const maxPathLen = Math.max(...rows.map((r) => r.relPath.length));

for (const row of rows) {
  const padding = " ".repeat(maxPathLen - row.relPath.length + 4);
  const coloredPath =
    row.dir === "."
      ? blue(bold(row.file))
      : blue(`${dim(`${row.dir}/`)}${blue(bold(row.file))}`);

  console.log(`  ${coloredPath}${padding}${green(row.size)}`);
}
console.log();

