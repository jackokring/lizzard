# System things
# include by "mod sys" and use by "just sys <name>"

# Variables
JUST := just_executable()

# CLI shortcuts
alias clean := clean-wasm
alias build := build-wasm
alias copy := copy-wasm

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

# Copy js files and map files for htmx and mathjax (TeX/MathML)
copy-vendor-htmx: (cp-v 'htmx.org/dist/htmx') (cp-m 'mathjax')
    @echo "Copied vendor htmx and mathjax assets"

# Copy wasm files
copy-wasm:
    cp wasmoon/dist/glue.wasm ./assets/wasm/wasmoon.wasm
    cp wasm.v/*.wasm ./assets/wasm/

# Remove build lock on old wasm builds for new build
clean-wasm:
    rm wasmoon/dist/glue.wasm || true
    rm wasm.v/*.wasm || true
    @echo "Wasm cleaned for new build"
    @echo "Maybe? just build"

# Fix dates to prevent long build issue in testing
older-wasm:
    touch wasmoon/dist/glue.wasm || true
    touch wasm.v/*.wasm || true
    @echo "Wasm build date hacked to be recent"
    @echo "Maybe? just sys clean-wasm"

# Builds wasmoon and any other wasm
build-wasm *vflags:
    #!/usr/bin/env bash
    # has to be a script form to make pushd and popd work correctly
    echo "Building wasmoon"
    pushd wasmoon
    if which emcc && [ ! -f "dist/glue.wasm" ]; then
      bun install
      bun run build:wasm
      bun run build
    else
      echo "{{ YELLOW }}Already built wasmoon or you've got no emcc{{ NORMAL }}"
      echo "Try? just sys clean-wasm"
      echo "Try? just tooling"
    fi
    popd
    pushd wasm.v
    for i in *.wasm.v; do
      # % short suffix removal %% for long est suffix removal
      # # short prefix removal ## for long est prefix removal
      if [ -f "${i%.*}" ] && [ "$i" -ot "${i%.*}" ]; then
        echo "You've made no edits to wasm.v/$i"
      else
        echo "Building WASM from wasm.v/$i"
        v {{ vflags }} -b wasm "$i"
      fi
    done
    popd
