# Project memory

## Product intent & audience

- Web rebuild of a Python Kali Linux WiFi security-testing tool ("Wifi-Hacking" by Ankit Kanojiya) originally distributed as `Wifi-Hacking-master.zip`.
- Original tool drives real system utilities (airodump-ng, aircrack-ng, crunch, reaver, bully, wifite, airgeddon, PixieWps, etc.) that cannot run in a browser; the web app is an educational, simulation-only replica.
- User expectation: faithful replica — same banner, menu, prompts, question order, and commands as the original script — with all buttons functioning like a real app. Also expects original code preserved (codes section / zip intact).
- Audience: users wanting an interactive demo/educational version of the terminal tool.

## Brand personality & voice

- Hacker-terminal aesthetic: green-on-black, ASCII-art banner from the original script.
- Voice mirrors the original tool's terminal prompts; includes a clear simulation-mode disclaimer (education/demos only).

## Visual design & UX direction

- Interactive terminal UI plus clickable menu buttons; clicking a button runs the option in the terminal.
- Terminal accepts typed numeric input like the original script.
- Each option asks the same prompts in the same order (interface, bssid, channel, file paths), shows the exact command that would run, then streams simulated tool output.
- Menu coverage: monitor mode start/stop, network scanning, handshake capture, wordlist/rockyou/brute-force crackers, wordlist creation, full wireless-tools installer (30+ tools incl. airgeddon, wifite v2), WPS attacks submenu (Reaver, Bully, wifite, PixieWps), WPS scanning, About Me screen.
- Structure: data module holding all menu options replicated from the original script; React app with terminal + buttons.

## Decisions, constraints & rationale

- Deployment previously failed because the project folder contained only the zip with no app; fixed by scaffolding the web app.
- Simulation chosen because browsers cannot access wireless hardware or run system pentesting tools.
- Build passes; user can preview then retry deployment.

## Open questions & assumptions

- Assume user accepts simulated output in place of real tool execution.
- Whether the original Python source should also be viewable/downloadable in a "codes section" of the site (user mentioned extracting all codes) — not yet confirmed as implemented or desired as a UI feature.
- No confirmed branding beyond the original ASCII banner.