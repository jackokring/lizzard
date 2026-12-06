# System things
# include by "mod sys" and use by "just sys <name>"

# Variables
JUST := (just_executable() + " -f " + module_file())
MOD := ("just -f " + module_file())
APT := if `which apt` != '' { 'apt install' } else if `which pacman` != '' { 'pacman -S' } else if `which dnf` != '' { 'dnf install' } else { 'false' }
DATE_TIME := `date +"%A %Y-%m-%d %H:%M:%S"`

# The just help for the sys module including a recipe list
[default]
help:
    @cat just.txt
    @echo "In module: {{ MOD }}"
    @echo "{{ DATE_TIME }}"
    @{{ JUST }} -l
