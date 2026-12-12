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
copy-test-modules: (cp-m 'chai') (cp-m 'chai-as-promised') (cp-m-root 'mocha') (cp-m 'mathjax')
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

# Copy wasm files
copy-wasm-files:
    cp wasmoon/dist/glue.wasm ./assets/wasm/wasmoon.wasm
    cp wasm.v/*.wasm ./assets/wasm/

# Remove build lock on old wasmoon build and new build
clean-wasmoon:
    rm wasmoon/dist/glue.wasm
    @echo "Wasmoon cleaned for new build"
    @echo "Maybe? just build"


# wasm builds wasmoon and any others
wasm-build-js *VFLAG:
    #!/usr/bin/env bash
    # has to be a script form to make pushd and popd work correctly
    which emcc || sudo {{ APT }} install emscripten || true
    echo "Building wasmoon"
    pushd wasmoon
    if [ ! -f "dist/glue.wasm" ] && $(which emcc); then
      bun install
      bun run build:wasm
      bun run build
    else
      echo "Already built wasmoon or you've got no emcc"
      echo "try? just sys clean-wasmoon"
    fi
    popd
    pushd wasm.v
    for i in *.wasm.v; do
      if [ "$i" -ot "${i.*}" ]; then
        echo "You've made no edits to wasm.v/$i"
      else
        echo "Building WASM wasm.v/$i"
        v {{ VFLAG }} -b wasm "$i" || echo "FAILED BUILD: wasm.v/$i"
      fi
    done
    popd
