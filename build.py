#!/usr/bin/env python3
"""Bundles src/ modules into a single self-contained InfiniBand-Exam-Simulator.html."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"

css = (SRC / "styles.css").read_text(encoding="utf-8")
js_files = [
    "data_course.js",
    "data_questions_1.js",
    "data_questions_2.js",
    "data_practice_tests.js",
    "sim_engine.js",
    "data_labs.js",
    "visuals.js",
    "app.js",
]

scripts = []
for name in js_files:
    code = (SRC / name).read_text(encoding="utf-8")
    # Escape any accidental closing script tags inside string literals
    code = code.replace("</script>", "<\\/script>")
    scripts.append(f"<!-- === {name} === -->\n<script>\n{code}\n</script>")

html = f"""<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NVIDIA InfiniBand AI &amp; HPC Networking — Exam &amp; Lab Simulator</title>
<style>
{css}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute">
  <defs>
    <linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#76b900"/>
      <stop offset="100%" stop-color="#2dd4bf"/>
    </linearGradient>
    <linearGradient id="rgok" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#2dd4bf"/>
    </linearGradient>
  </defs>
</svg>

<button class="menushow" id="menushow" title="Show sidebar">☰ Menu</button>

<div class="app">
  <aside class="side">
    <div class="brand">
      <div class="mark">IB</div>
      <div>
        <b>InfiniBand Simulator</b>
        <small>AI &amp; HPC Fabric Mastery</small>
      </div>
    </div>
    <nav class="nav" id="nav"></nav>
    <div class="sidefoot">
      <div id="sideprog"></div>
      <div class="sideacts">
        <button class="themebtn" id="themebtn" title="Toggle Light/Dark theme"></button>
        <button class="themebtn" id="menubtn" title="Hide sidebar"></button>
      </div>
    </div>
  </aside>
  <main class="main" id="main"></main>
</div>

<!-- Built-in vi Configuration Editor Modal -->
<div class="modal" id="editor" role="dialog" aria-modal="true" aria-labelledby="edname">
  <div class="box">
    <div class="row">
      <b id="edname" style="font-family:var(--mono);font-size:14px">/etc/opensm/opensm.conf</b>
      <span class="spacer"></span>
      <button class="btn ghost sm" id="edtpl_pkey" title="Insert multi-tenant PKey template">Insert PKey template</button>
      <button class="btn ghost sm" id="edtpl_qos" title="Insert 4-VL QoS SL2VL &amp; VLArb template">Insert QoS template</button>
      <button class="btn ghost sm" id="edtpl_ar" title="Insert Fat-Tree + LMC=1 + AR template">Insert AR+LMC template</button>
    </div>
    <textarea id="edtext" spellcheck="false"></textarea>
    <div class="row">
      <span class="small dim">Ctrl+S / Cmd+S to save · Esc to cancel · Tab inserts 2 spaces</span>
      <span class="spacer"></span>
      <button class="btn" id="edcancel">Cancel</button>
      <button class="btn pri" id="edsave">Save &amp; Close</button>
    </div>
  </div>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>
<canvas id="fx"></canvas>

{chr(10).join(scripts)}
</body>
</html>
"""

out_main = ROOT / "InfiniBand-Exam-Simulator.html"
out_index = ROOT / "index.html"
out_main.write_text(html, encoding="utf-8")
out_index.write_text(html, encoding="utf-8")
print(f"Built {out_main.name} and {out_index.name}: {len(html):,} bytes ({len(html.splitlines()):,} lines)")
