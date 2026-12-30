# Project memory

## Product intent & audience

- Web rebuild of the Python Kali Linux WiFi security-testing tool ("Wifi-Hacking" by Ankit Kanojiya, original `Wifi-Hacking-master.zip`), as an interactive educational site.
- User demanded a real Linux terminal running on the website itself, not externally. Implemented as an in-browser Alpine Linux VM (v86 WebAssembly PC emulator): real kernel, real shell, runs entirely client-side (~60 MB first boot), login `root`.
- Audience: users wanting an interactive demo/educational version of the terminal tool.

## Brand personality & voice

- Hacker-terminal aesthetic: green-on-black, original script's ASCII-art banner.
- Voice mirrors the original tool's terminal prompts; clear simulation/honesty disclaimers where attacks can't actually run.

## Visual design & UX direction

- App now has three tabs on the right side: **Linux Terminal**, **Real Mode Commands**, **Codes**.
- Linux Terminal tab: "BOOT LINUX" button launches the v86 Alpine VM with a launch/boot screen; typed commands execute for real (install packages, create files, run tools that don't need WiFi hardware, e.g. crunch, aircrack against a test capture).
- Real Mode tab: original menu buttons drive an interactive prompt flow (interface, bssid, channel, file paths — same order as the script), then produce copy-ready real commands for pasting into a Kali terminal. Full original menu coverage: monitor mode start/stop, scanning, handshake capture, wordlist/rockyou/brute-force crackers, wordlist creation, wireless-tools installer (30+ tools), WPS attacks submenu (Reaver, Bully, wifite, PixieWps), WPS scanning, About Me.
- Codes tab: complete unmodified original `Wifi-Hacking.py`, line-numbered, with Copy-all and Download buttons.
- Structure: data module holding menu options replicated from the script; React (Vite) app; Terminal.jsx wires buttons to terminal; styles for tabs, VM screen, launch screen, codes viewer.

## Decisions, constraints & rationale

- Honest constraint maintained: WiFi attack options (1–4, 10–11) cannot run anywhere in a browser — the VM has no WiFi adapter and browsers can't access wireless hardware. Those options surface real, copy-paste commands instead of faking execution.
- v86/Alpine chosen as the only genuinely real in-browser Linux option; runs locally after download, no server needed.
- Earlier deployment failure was due to shipping only the zip; app now scaffolded and build passes.

## Open questions & assumptions

- Assume user accepts that WiFi-attack options yield copyable commands rather than real execution; expect possible pushback on this.
- Original ASCII banner is the only confirmed branding.
- Whether VM session persistence or additional distro/tools (beyond Alpine base) is wanted is unexplored.