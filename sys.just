# System things
# include by "mod sys" and use by "just sys <name>"

# Variables
JUST := (just_executable() + " -f " + module_file())
MOD := ("just -f " + module_file())
APT := if `which apt` != '' { 'apt install' } else if `which pacman` != '' { 'pacman -S' } else if `which dnf` != '' { 'dnf install' } else { 'false' }
DATE_TIME := `date +"%A %Y-%m-%d %H:%M:%S"`

# CLI shortcuts
alias h := help

# The just help for the sys module including a recipe list
[default]
help:
    @echo "In module: {{ MOD }}"
    @{{ JUST }} -l
