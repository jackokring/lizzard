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

# Copy build js files which don't have to be served
copy-build-js: (cp-b 'marked/lib/marked.esm') (cp-b 'jquery/dist/jquery') (cp-b 'underscore/underscore-esm') (cp-b 'backbone/backbone')
    @echo "Copied build js (tree location)"

# Copy css specific js, css
copy-vendor-css: (cp-v-css 'bootstrap/dist/css/bootstrap') (cp-v 'bootstrap/dist/js/bootstrap.bundle') (cp-v 'less/dist/less')
    @echo "Copied vendor css assets"

# Copy js files and map files for htmx
copy-vendor-htmx: (cp-v 'htmx.org/dist/htmx')
    @echo "Copied vendor htmx assets"

# Copy wasmoon wasm file
copy-wasmoon:
    cp wasmoon/dist/glue.wasm ./assets/wasmoon/
