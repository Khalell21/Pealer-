#!/bin/bash
# Guardrails (concept 07). PreToolUse hook: exit 2 blocks the call and shows the reason to Claude.
input=$(cat)
tool=$(jq -r '.tool_name // empty' <<<"$input")

block() { echo "Bloqué par les guardrails Pealer- : $1" >&2; exit 2; }

if [ "$tool" = "Bash" ]; then
  cmd=$(jq -r '.tool_input.command // empty' <<<"$input")
  grep -Eq 'git push[^|;&]*(--force|-f( |$))' <<<"$cmd" && block "push forcé interdit."
  grep -Eq 'git push[^|;&]*[ :]main( |$)' <<<"$cmd" && block "push direct sur main interdit : passe par une branche."
  grep -Eq 'rm -rf? +(/|~|\$HOME)( |$)' <<<"$cmd" && block "suppression de / ou du dossier personnel interdite."
fi

if [ "$tool" = "Write" ] || [ "$tool" = "Edit" ]; then
  text=$(jq -r '(.tool_input.content // "") + (.tool_input.new_string // "")' <<<"$input")
  grep -Eq '(sk-[A-Za-z0-9_-]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)' <<<"$text" \
    && block "ce contenu ressemble à une clé secrète. Les clés vont dans l'environnement cloud, pas dans le repo."
fi
exit 0
