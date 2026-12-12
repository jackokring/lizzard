# Lizzard and HTMX

A simple stack of `postgres`, `v`, `htmx`, and maybe some auxiliary backend
languages such as `lua`, `python`, and others for special functions.

The first build may take some time and 8 GB is recommended. This is due to
the `v` tooling doing a full `WASM` backend self build, and tool downloads and
installation. The tooling caches the self build, so later builds are faster.

The automation scripting is to be integrated by `just` as a master control
command, and a `justfile`. That seems about complex enough for reasonable
compiled server code with static typing (`v` is similar to `go`) and enough
flexibility to extend the `*.js` ecosystem without relying on its syntax
(which I don't enjoy due to a few coercion issues and ...).

```bash
# to install bun from npm
npm run bun
# OR via curl and add to ~/.bashrc for bash (other shells vary)
curl -fsSL https://bun.com/install | bash
echo 'export BUN_INSTALL="$HOME/.bun"' >> ~/.bashrc
echo 'export PATH="$BUN_INSTALL/bin:$PATH"' >> ~/.bashrc
# reload
source ~/.bashrc
# to activate just
bun just
# now just shows help
just
# maybe even link the /usr/bin/npm to bun by
bun bun-link
```

It should be noted that things can only get so far without setting a concrete
project functional goal, and so here's a plan list. Of course it's written as
a list designed for an AI to go through. I don't think AIs are stupid, just
that they have little understanding of a massive context ...

## Plan List

- [ ] Must be cheap to operate due to funding restriction
- [ ] Must be enjoyable enough to be usable many times
- [ ] Must not be something of a clone of something there is much of
- [ ] Must not involve any restricted class of user via authentication (18+)
  - [ ] Not that it's 18+ in nature, just 18+ to enjoy
- [ ] Avoid large data uploads
- [ ] Avoid anything requiring customer service for as-is software

## TODO List

- [ ] `@include '<file_no_ext>'` for nested template
  - `@@` for a literal `@`
- [x] Pre-compiled minified `bootstrap` 5
- [x] Pre compiled minified `htmx.min.js`
- [ ] JS (or WASM) for `v`'s backend to make worker for frontend
  - `v -o <*>.js <*>.v` for native JS output, `v -o <*>.c <*>.v` for `C` output
  - `emcc` from package `emscripten` for the WASM (and loading JS) from `C`
    when `emcc` is available
- [ ] TUI monitor of backend using `term` and `term.ui`
- [ ] Optional GUI monitor of backend or local dev server
  - Use `ui` as `gui` and `ui2` not pure `v` and smallest
- [ ] Look into `vab` Android front end option
  - Seems an install and a new key store key for signing required
- [ ] Other `C` based platform frontends option (ANSI)
- [ ] Use `.vsh` for script files
  - [ ] Use `just` embedding shebang `#!` recipes
- [x] Avoid `lua` mixing by apt package `liblua5.1-0-dev` fixing `luarocks`
      config and use `--local` luarocks installs
- [ ] Maybe even `luajit` and `luarocks install sh` scripting
  - `lua` is OK for many uses. I like it as a simple dynamic tool
- [ ] Embed `lua` backend for some uses
- [x] Added `lua` frontend for some uses using `wasmoon`
- [ ] `just` launch security verify by `: auth_task` before any RPC
  - [ ] No wildcard or eval of CLI command lines EVER (generic RPC bad)
  - [ ] Some version bump automation for some `just` tasks
- [ ] Logging of requests `access_log` and `stamp`/`finish`
- [ ] `app.route_use('/route', veb.body_limit[Context](size))` for max requests
      size control middleware
- [ ] `@['/:path...'; get; post; host: 'eg.com']` route decorators with args
- [ ] `app.enable_markdown_negotiation = true` for client markdown via
      `Accept: text/markdown` header on requests
  - `<div hx-get="/url" hx-headers='{"Accept": "text/Markdown"}'></div>`
    to allow ajax markdown. Then inflate frontend client side
- [ ] `spec := veb.openapi_json[App, Context](app, 'API', '1.0.0')!` for
      creating an OpenAPI specification file. Maybe with authentication
- [ ] Set cookie `secure` to `true` and use HTTPS. Make SSL key
- [ ] `app.use(veb.secure_headers[Context]())` for security
- [ ] `app.enable_static_compression = true` for compression.
  - `app.static_compression_mime_types = [veb.mime_types['.less'], ...]` for
    all the types that should be compressed
  - For dynamic routes for some efficiency `app.use(veb.encode_auto[Context]())`
- [ ] `favicon.svg`, `robots.txt`, `sitemap.xml` (maybe using sitemap indexes)
- [ ] `https://github.com/commandprompt/plx` for maybe some `postgres` languages
      added in between `$$ ... $$` delimiters
- [ ] `https://github.com/tablecli/tablecli` for maybe easy `postgres` TUI
- [x] `python` and `click` (for nice CLI arguments) for tooling
- [x] `jquey`, `underscore` and `backbone` just in case needed
- [x] `lit` for some frontend JS options
- [x] `bun` tooling too for `typescript`
- [x] `chai` for `expect` and `should` testing
- [x] `mocha` testing also

## All Done List

- [ ] I can't think of anything else to add to the TODO
