# System things
# include by "mod sys" and use by "just sys <name>"

# Variables
JUST := just_executable()
APT := if `which apt` != '' { 'apt install' } else if `which pacman` != '' { 'pacman -S' } else if `which dnf` != '' { 'dnf install' } else { 'false' }
DATE_TIME := `date +"%A %Y-%m-%d %H:%M:%S"`

# CLI shortcuts
alias h := help

# The just help for the sys module including a recipe list
[default]
help: && help-modules
    @cat just.txt
    @echo "{{ DATE_TIME }}"
    @echo "Command: just ..."
    @{{ JUST }} -l

# Help for modules
[private]
help-modules:
    #!/usr/bin/env bash
    for i in *.just; do
      echo "Command: just ${i%.*} ..."
      {{ JUST }} -l -f "$i"
    done
