#!/usr/bin/env bash
if [ ! -f "v_arm64" ]; then
v -os linux -arch arm64 -cc ~/arm-gcc/bin/aarch64-none-linux-gnu-gcc -all-backends -gc none -prod -o v_arm64 cmd/v
fi
mv v_arm64 ~/.local/bin/v
