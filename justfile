# Modules by <name>.just files
# Use by just sys <sub-recipe>

# System module
mod sys

# Avoids evaluating unused variables when that can be detemined
set lazy
# Load .env
set dotenv-load
# Use an npm binary as an option
export PATH := "./node_modules/.bin:" + env('PATH')
# Variables
## An interesting way of getting a better password prompt
## works for linux[debian, arch, fedora]
JUST := just_executable()
APT_CMD := if `which apt` != '' { 'apt install' } else if `which pacman` != '' { 'pacman -S' } else if `which dnf` != '' { 'dnf install' } else { 'false' }
APT_SUDO := "sudo " + APT_CMD
APT := JUST + " sudo "
DATE_TIME := `date +"%A %Y-%m-%d %H:%M:%S"`
PROD := "--production"
VPROD := " -prod "
GLOB := JUST + " glob "

# Colors
# RED, GREEN, YELLOW, BLUE, MAGENTA, CYAN, WHITE, BOLD, NORMAL

# CLI shortcuts
alias doh := unpublish
alias put := gacp
alias get := pull

## Arguments
# Argument names can follow the recipe name and be "" quoted on the CLI
# to supply as one argument (as is usual).
# The last argument may be varadic by + (1 or more) or * (zero or more).
# The {{name}} form is used for argument expansion and '{{name}}' can be
# used to prevent CLI "" from being split by just.
# A '\'' sequence is then within the CLI "" to get a ' character.

## Dependants
# Dependants are placed after the : in a way similar to make.
# They are only invoked once for a unique set of parameter values.
# Mulltiple recipies can follow just on the CLI and dependancies work
# Recusive calling of just can run mid recipe but may call its own set
# of recalculated dependancies.
# [parallel] on the line above a recipe makes dependancies run parallel.

## General
# [group('name')] can be used a number of times as a recipe decorator
# to improve the just --list of recipies with a group organization.
# A name starting with _ or decorated [private] is never listed.
# [android], [dragonfly], [freebsd], [linux], [macos], [netbsd], [openbsd],
# [unix], and [windows] are also conditional decorators.
# Literal {{ can be done by {{'I {{LOVE}} curly braces!'}}, with the
# '' being within an interpolation {{ ... }} evaluation.
# `` backtick evaluation, / cat directory and + string cat work in
# evaluations.
# f'' format strings with {{ ... }}, and x'' shell expanded with $ENV
# variables are allowed.

## Coding
# if ... { ... } else { ... }
# returns a short circuited evaluation based on a condition.
# ==, != and =~ (regex match) are available.
# There are many built in functions name(param).
# Sigils @ (no print command), - (continue no error).
# Sigil before recipe makes it apply all lines with @ (print command inverted).
# #! shebang on commands for any language recipe.
# @shebangedrecipe: prints the recipe before running it.
# A shebang is run all at once and not line by line in a new shell.
# Note pwd is set to the dir with the justfile.
# [env("VAR", "VALUE")] decorates an environment export for a recipe.
# Modules by "mod <name>" to import and "<name>.just" as filename.
# [confirm("Are you sure?")] for recipe confirmations.
# [timestamp] is an information print decorator.
# [positional-arguments] passes $0, $1, $2, ... .
# For befores and afters it's possible to write
# name: [<dependencies> ...] [&& <subsequents> ...]

## It's not everything but most of the essentials
# Place further notes here.

# choose using fzf (trainspotting mode -[--])
choose:
    {{ JUST }} --choose

# Sudo a package install
sudo package:
    @echo "{{ RED }}{{ BOLD }}Adminstration password needed{{ NORMAL }}"
    @echo "Functionality maybe limited without the install"
    @echo "A blank password will skip the install (are you missing anything?)"
    -{{ APT_SUDO }} {{ package }}

# Make a glob string of what without regex not $(just glob not what...)
glob not *what:
    #!/usr/bin/env bash
    files=()
    for f in {{ what }}; do  # glob what
      if [[ ! "$f" =~ {{ not }} ]]; then  # regex not
        files+=("$f")  # add it to the files array
      fi
    done
    printf %s "${files[@]}"  # print

# The just help for the project including a recipe list
[default]
help:
    @cat just.txt
    @echo "{{ DATE_TIME }}"
    @echo "Command: just ..."
    @{{ JUST }} -l --list-submodules

# bun check
check:
    bun check assets/back-ts/ assets/front-ts assets/tests-ts

# bun build ... && v [...] && uv build
build *vflags: tooling && tests-ui assets-copy
    # build all wasm files including wasmoon lua
    {{ JUST }} sys build-wasm {{ vflags }}
    # syntax check
    {{ JUST }} check
    # back end and also some webworker no DOM things
    bun build assets/back-ts/*.ts --outdir assets/back-js --target bun {{ if vflags =~ VPROD { PROD } else { "" } }}
    # pure front end module js build
    bun build $({{ GLOB }} global.ts$ "assets/front-ts/*.ts") --outdir assets/front-js --target browser {{ if vflags =~ VPROD { PROD } else { "" } }}
    # and for any global browser code
    bun build assets/front-ts/*.global.ts --outdir assets/front-js --target browser --format iife {{ if vflags =~ VPROD { PROD } else { "" } }}
    # pure front end tests js build
    bun build assets/tests-ts/*.ts --outdir assets/tests-js --target browser {{ if vflags =~ VPROD { PROD } else { "" } }}
    # main server
    v {{ vflags }} main.v
    # python package
    -uv build

# bun run --bun --install=fallback --watch [...]
run *args:
    bun run --bun --install=fallback --watch {{ args }}

# bun install [...]
bun *args:
    bun install {{ args }}

# Remove git remote files which are in .gitignore
unpublish: && gacp
    git ls-files -i -c --exclude-standard -z |xargs -0 --no-run-if-empty git rm --cached --

# Git add commit push with date if no ["message"]
gacp message=DATE_TIME:
    git add .
    git commit -m "{{ message }}"
    git push

# Install python management by pipx and uv
[linux]
[private]
uv-pipx:
    @which pipx || ({{ APT }} pipx && pipx ensurepath) || echo "{{ RED }}You've got no pipx for python{{ NORMAL }}"
    @which pipx && which uv || (pipx install uv && uv venv) || echo "{{ RED }}You've got no uv for python{{ NORMAL }}"

# uv pip install [...]
pip *args: uv-pipx
    -uv pip install {{ args }}

# uv run [...]
uv *args: uv-pipx
    -uv run {{ args }} || true

# Install V language compiler (only amd64 and aarch64)
[linux]
[private]
vlang:
    #!/usr/bin/env bash
    arch=$(uname -m)
    rm ~/.local/bin/v
    if  [[ $arch == arm* ]] || [[ $arch == aarch64 ]]; then
      # origionally to load the tooling onto a Chromebook
      arch="_arm64"
      "./vlang_arm64/v" symlink ~/.local/bin
    else
      arch=""
      "./vlang/v" symlink ~/.local/bin
    fi

    which v && exit 0

    latest() {
      curl --silent "https://api.github.com/repos/vlang/v/releases/latest" | LC_ALL=C tr -d "\n" | sed -e 's|^.*\("tag_name"[^,]*\).*|\1|' | cut -d'"' -f4
    }

    download() {
      echo "Downloading: https://github.com/vlang/v/releases/download/$1/v_linux$2.zip"
      curl -fsSL "https://github.com/vlang/v/releases/download/$1/v_linux$2.zip" --output v_linux.zip
      unzip "v_linux.zip"
      rm "v_linux.zip"
      rm -rf "vlang$2"
      mv v "vlang$2"
      "./vlang$2/v" symlink ~/.local/bin
    }

    download `latest` $arch

# Install Emscripten WASM compiler
[linux]
[private]
emscripten:
    @which emcc || {{ APT }} emscripten || echo "{{ RED }}You've got no emscripten for wasm{{ NORMAL }}"

# Run main V binary ./main [...]
main *args: build
    ./main {{ args }}

# v install [...]
v *args: vlang
    v install {{ args }}

# Synchronize packages
sync: bun v uv-pipx
    -uv sync

# Install all tooling
tooling: uv-pipx emscripten vlang sync && complete
    @echo "{{ GREEN }}No errors? Good.{{ NORMAL }}"

# Refresh updatable online live assets
[private]
assets-copy:
    {{ JUST }} sys copy-test-modules
    {{ JUST }} sys copy-vendor-css
    {{ JUST }} sys copy-vendor-htmx
    {{ JUST }} sys copy-wasm

# Upgrade all tooling (not assets)
upgrade: tooling
    bun upgrade
    v up
    -uv self update

# Update offline assets (not tooling)
update: tooling
    bun update
    v upgrade
    {{ JUST }} sys clean-wasm
    -uv sync --upgrade

# Build browser test include mocha-tests.html
[private]
tests-ui:
    #!/usr/bin/env bash
    echo "" > templates/mocha-tests.html
    for i in assets/tests-js/*.js; do
      echo "<script src='/${i}' type='module'></script>" >> templates/mocha-tests.html
    done

# Install bash shell completions
[private]
complete:
    mkdir -p ~/.local/share/bash-completion/completions
    {{ JUST }} --completions bash > ~/.local/share/bash-completion/completions/just

# List all modules from all sources
list: uv-pipx vlang
    bun list
    v list
    -uv pip list

# Git stash and pull
reset: && complete
    git stash
    git pull
    git stash list

# Git stash pull and pop if possible
pull: reset && complete
    git stash pop || true
    git stash list
