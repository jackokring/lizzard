import type { BunPlugin } from "bun";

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

// Grab CLI arguments after `bun run build.ts`, fallback to default
const patterns = Bun.argv.slice(2);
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

await Bun.build({
  entrypoints, // Your entry file that imports the minified JS
  outdir: "assets/front-js",
  target: "browser",
  plugins: [ignoreNodeBuiltins],
});

