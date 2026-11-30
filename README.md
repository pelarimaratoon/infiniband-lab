# NVIDIA InfiniBand AI & HPC Networking — Interactive Study & Exam Simulator

An offline-ready, browser-based **InfiniBand Learning Portal, Visual Lab, Stateful CLI Simulator, and Exam Prep Suite** covering InfiniBand Fundamentals through Deep-Dive AI Data Center Networking.

---

## Features

- **Structured Course (4 Domains · 16 Objectives)** — Study notes, comparison tables, real OpenSM/MLNX-OS config snippets, 57 guided CLI commands, ordering drills, and 8-question objective tests (80% pass mark).
- **Interactive Visual Lab (4 Live Simulators)**
  - **Fabric & Routing Simulator**: Interactive Leaf-Spine SVG (`MINHOP`, `UPDN`, `Fat-Tree`, `Adaptive Routing`, `LMC` toggle, spine link shutdown failover, and **Credit Loop Deadlock** simulation).
  - **RDMA & GPUDirect Animator**: Traditional TCP/IP vs. Native Zero-Copy RDMA vs. GPUDirect RDMA vs. GPUDirect Storage.
  - **InfiniBand Packet Inspector**: Clickable `LRH`, `GRH`, `BTH`, `DETH/RETH`, `Payload`, and `ICRC/VCRC` explorer.
  - **Live QoS & VLArb Calculator**: Interactive VL0–VL3 weight sliders, link speed selector (`40G QDR` / `200G HDR` / `400G NDR` / `800G XDR`), hex weights, bandwidth bars, and live `opensm.conf` generator.
- **40 Active-Recall Flashcards** — 3D flip cards with domain filters, keyboard shortcuts (`Space`, `←`, `→`), and mastery tracking.
- **Stateful InfiniBand Fabric Terminal & 8 Hands-On Labs** — 3 Exam-Style Challenges + 5 Deep-Dive Labs (Guided & Timed Challenge modes) plus a Free-Practice Sandbox supporting `ibstat`, `ibv_devinfo`, `ibaddr`, `ibhosts`, `ibswitches`, `ibnetdiscover`, `iblinkinfo`, `ibping`, `ibroute`, `ibtracert`, `sminfo`, `smpquery`, `ibdiagnet`, `perfquery`, `ib_write_bw`, `ib_write_lat`, `ibdump`, `mlxlink`, `mlxconfig`, `opensm`, `kill -HUP`, built-in `vi` config editor, and `ssh spine01` MLNX-OS CLI.
- **169 Exam-Grade Questions & Full Exam Simulation** — Practice Quiz, Practice Test 1 (30 scenario Qs), Practice Test 2 (30 deep-dive Qs), Comprehensive Mastery Test (50 Qs), and a 120-minute Full Exam Simulation (30 timed Qs + 3 hands-on lab challenges weighted 50/50) with per-option wrong-answer explanations.
- **Searchable Command Cheat Sheet, 7-Layer Troubleshooting Matrix, XP/Leveling, and Dark/Light Theme** (progress saved locally in `localStorage`).

---

## Quick Start (Choose Any Method)

### Option 1: One-Command Start & Stop (Recommended — macOS / Linux)

Clone the repository and use the included `./manage.sh` helper script:

```bash
git clone <YOUR_GITHUB_REPO_URL>
cd infiniband-lab

# Start the local web server in the background (default port 8765)
./manage.sh start

# Or start and automatically open your default browser
./manage.sh start --open
```

**Access the UI in your browser:**
- **URL:** `http://localhost:8765/` (or `http://localhost:8765/InfiniBand-Exam-Simulator.html`)

**Check status, change port, or stop the server:**

```bash
# Check if the simulator server is running
./manage.sh status

# Stop the simulator server
./manage.sh stop

# Use a custom port (e.g., 9000)
./manage.sh start 9000

# Restart the server
./manage.sh restart
```

---

### Option 2: Manual Start & Stop (macOS / Linux / Windows PowerShell)

No scripts or dependencies required—only Python 3:

```bash
# Start server (foreground)
python3 -m http.server 8765
```

- **Access UI:** Open `http://localhost:8765/` in Chrome, Edge, Firefox, or Safari.
- **Stop server:** Press `Ctrl + C` in the terminal window.

*(On Windows, if `python3` is not found, run `python -m http.server 8765` or `py -m http.server 8765`.)*

---

### Option 3: Zero-Server Offline Open

Because `InfiniBand-Exam-Simulator.html` is completely self-contained (zero external CDN or internet dependencies), you can simply:

1. Double-click **`InfiniBand-Exam-Simulator.html`** (or `index.html`) in Finder / File Explorer.
2. It opens directly in your default browser and works 100% offline.

---

### Option 4: Host Free on GitHub Pages (No Local Setup for Visitors)

This repository includes a root `index.html`, so anyone can access it via a public link:

1. Push this repository to GitHub.
2. Go to **Repository Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. After ~1 minute, access the live UI at:
   `https://<your-username>.github.io/<your-repo-name>/`

---

## Project Structure & Development

```text
infiniband-lab/
├── InfiniBand-Exam-Simulator.html   # Standalone single-file build
├── index.html                       # Root entry point (for localhost & GitHub Pages)
├── manage.sh                        # Start / stop / status / rebuild helper script
├── build.py                         # Bundles src/ modules into standalone HTML
├── README.md
└── src/
    ├── styles.css                   # Dark/Light theme & responsive layout
    ├── data_course.js               # 16 objectives, cheat sheet, 40 flashcards, reference
    ├── data_questions_1.js          # Domain 1 & 2 question bank
    ├── data_questions_2.js          # Domain 3 & 4 question bank
    ├── data_practice_tests.js       # Practice Test 1, Practice Test 2 & 50-Q Mastery Test
    ├── sim_engine.js                # Stateful Linux IB, OpenSM & MLNX-OS CLI simulator
    ├── data_labs.js                 # 16 hands-on drills + 8 full labs (3 exam challenges)
    ├── visuals.js                   # 4 interactive SVG & QoS visual simulators
    └── app.js                       # SPA navigation, quizzes, exams, terminal & vi modal
```

### Rebuilding After Editing `src/`

If you customize questions, labs, or styles inside `src/`, rebuild the standalone HTML files with:

```bash
./manage.sh build
# or:
python3 build.py
```

---

## Keyboard Shortcuts Inside the UI

| Context | Shortcut | Action |
| :--- | :--- | :--- |
| Quizzes & Exams | `1`–`4` | Select option A–D |
| Quizzes & Exams | `Enter` | Move to next question |
| Flashcards | `Space` | Flip card |
| Flashcards | `←` / `→` | Previous / Next card |
| Terminal | `↑` / `↓` | Command history |
| Terminal | `Ctrl + L` | Clear terminal screen |
| Terminal (Maximized) | `Esc` | Restore terminal size |
| `vi` Config Editor | `Ctrl + S` / `Cmd + S` | Save & close file |
| `vi` Config Editor | `Esc` | Cancel without saving |
