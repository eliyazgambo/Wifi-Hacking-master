# Project memory

## Product intent & audience

- Web rebuild of the Python Kali Linux WiFi security-testing tool ("Wifi-Hacking" by Ankit Kanojiya), as an interactive educational site.
- Real Linux terminal in-browser via v86 WebAssembly PC emulator running Alpine Linux VM (client-side, ~50–60 MB image, login `root`).
- Audience: users wanting an interactive demo/educational version of the terminal tool.

## Brand personality & voice

- Hacker-terminal aesthetic: green-on-black, original script's ASCII-art banner.
- Voice mirrors the original tool's terminal prompts; honest disclaimers where attacks can't actually run.

## Visual design & UX direction

- Right-side tabs: **Linux Terminal**, **Real Mode Commands**, **Codes**.
- Linux Terminal tab: "BOOT LINUX" button launches the VM with a launch/boot screen; VM auto-logs-in as root — user types nothing. Ready state shown via "LINUX RUNNING — REAL".
- **Combined flow**: clicking any Real Mode menu button switches to the Linux Terminal tab and auto-executes live in the VM — installs real tools (`apk add aircrack-ng`, `crunch`, git clones of airgeddon/wifite v2) then runs the actual command with output streaming in the terminal.
- Real Mode tab retains original menu coverage (monitor mode, scanning, handshake capture, crackers, wordlist creation, wireless-tools installer, WPS submenu, About Me) driving this auto-execution flow.
- Codes tab: full unmodified `Wifi-Hacking.py`, line-numbered, Copy-all/Download buttons.
- Structure: data module replicating script's menu options; shared command module for VM auto-execution; React (Vite) app; Terminal.jsx wires buttons to terminal.

## Decisions, constraints & rationale

- WiFi attack options (1–4, 10–11) still cannot run in-browser (no WiFi adapter access); they print real Kali copy-paste commands instead of faking execution. Everything else genuinely executes in the VM.
- v86/Alpine chosen as the only genuinely real in-browser Linux option; runs locally, no server.
- Alpine image now ships bundled with the site (self-hosted) — external Alpine download server lacked CORS permission and blocked VM boot.
- Auto-login detection rewritten to use the emulator's actual screen-reading API (prior nonexistent method caused boot to hang undetected).
- VM networking goes through the v86 project's public relay; if unreachable, install commands fail honestly rather than hanging — boot itself still succeeds.
- Auto-execution implemented at user's explicit request ("combined choosing with linux") — clicks should feel like driving the real machine.

## Open questions & assumptions

- Assume user accepts WiFi-hardware options yield copyable commands, not real execution; possible pushback expected.
- Whether VM session persistence or additional distros/tools beyond Alpine base are wanted is unexplored.
- VM boot delay before auto-executed commands may need UX handling (feedback while booting/installing).
- Reliability of the v86 public network relay for installs is unverified in production.