# System things
# include by "mod sys" and use by "just sys <name>"

# Variables
JUST := just_executable()
APT := if `which apt` != '' { 'apt install' } else if `which pacman` != '' { 'pacman -S' } else if `which dnf` != '' { 'dnf install' } else { 'false' }
DATE_TIME := `date +"%A %Y-%m-%d %H:%M:%S"`

# CLI shortcuts
# alias h := help

# The just help for the sys module including a recipe list
[default]
[private]
proxy:
    @{{ JUST }}

# Copy an npm module
[private]
cp-m name:
    cd node_modules && cp -r {{ name }} ../assets/

# Copy an npm module to the project root
[private]
cp-m-root name:
    cd node_modules && cp -r {{ name }} ../

# Copy complete npm testing modules
copy-test-modules: (cp-m 'chai') (cp-m 'chai-as-promised') (cp-m-root 'mocha')
    @echo "Copied test modules to assets and root"

# Copy js plus map files to vendor
[private]
cp-b file:
    cp node_modules/{{ file }}.js* ./build-js/

# Copy js plus map files to vendor
[private]
cp-v file:
    cp node_modules/{{ file }}.js* ./assets/vendor/

# Copy js plus map files to vendor
[private]
cp-v-css file:
    cp node_modules/{{ file }}.css* ./assets/vendor/

# Copy css specific js, css
copy-vendor-css: (cp-v-css 'bootstrap/dist/css/bootstrap') (cp-v 'bootstrap/dist/js/bootstrap.bundle') (cp-v 'less/dist/less')
    @echo "Copied vendor css assets"

# Copy js files and map files for htmx
copy-vendor-htmx: (cp-v 'htmx.org/dist/htmx')
    @echo "Copied vendor htmx assets"

# Copy wasmoon wasm file after build
copy-wasmoon:
    #!/usr/bin/env bash
    pushd wasmoon
    bun install
    which emcc || sudo {{ APT }} install emscripten || echo "You've got no WASM"
    which emcc || exit 0
    bun run build:wasm
    bun run build
    popd
    cp wasmoon/dist/glue.wasm ./assets/wasmoon/

# wasm build
wasm-build-js:
    #!/usr/bin/env bash
    # UNDER CONSTRUCTION
    ### v -b wasm -os browser wasm.v/test.wasm.v || true
    ### v -b js -os browser wasm.v/test.js.v || true
    ### v -cc emcc -os wasm32_emscripten -cflags '-sSINGLE_FILE=1' wasm.v/test.wasm.v -o wasm.v/test.js || true
    # first C code
    v wasm.v/test.wasm.v -o wasm.v/test.c
    # any mangling?
    # then emmc emscripten to .wasm
