#!/usr/bin/env python3
"""Construit voicekeeper.html : injecte prompt.md (en JSON, < échappé) dans template.html."""
import json, pathlib
here = pathlib.Path(__file__).parent
prompt = (here.parent / "prompt.md").read_text(encoding="utf-8")
payload = json.dumps(prompt, ensure_ascii=False).replace("<", "\\u003c")
html = (here / "template.html").read_text(encoding="utf-8").replace("__PROMPT__", payload, 1)
(here / "voicekeeper.html").write_text(html, encoding="utf-8")
print("voicekeeper.html :", len(html), "caractères")
