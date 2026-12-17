#!/usr/bin/env bash
if [ ! -f "v_arm64" ]; then
v -os linux -arch arm64 -cc ~/arm-gcc/bin/aarch64-none-linux-gnu-gcc -all-backends -gc none -prod -o v_arm64 cmd/v
fi
# for symlink replace
mv v_arm64 v
