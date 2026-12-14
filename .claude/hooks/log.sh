#!/bin/bash
# Observability (concept 08). PostToolUse hook: one JSON line per tool call in logs/tool-calls.jsonl (gitignored).
dir="${CLAUDE_PROJECT_DIR:-.}/logs"
mkdir -p "$dir"
jq -c '{ts: (now | todate), session: .session_id, tool: .tool_name,
        target: (.tool_input.file_path // .tool_input.command // .tool_input.subagent_type // .tool_input.skill // "" | tostring | .[0:200])}' \
  >> "$dir/tool-calls.jsonl" 2>/dev/null
exit 0
