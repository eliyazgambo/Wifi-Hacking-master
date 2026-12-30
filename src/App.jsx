import { useState } from 'react'
import Terminal from './components/Terminal.jsx'
import { OPTIONS } from './data/options.js'

const BANNER = `---------------------------------------------------------------------------------------
██╗    ██╗██╗███████╗██╗       ██████╗██████╗  █████╗  ██████╗██╗  ██╗███████╗██████╗
██║    ██║██║██╔════╝██║      ██╔════╝██╔══██╗██╔══██╗██╔════╝██║ ██╔╝██╔════╝██╔══██╗
██║ █╗ ██║██║█████╗  ██║█████╗██║     ██████╔╝███████║██║     █████╔╝ █████╗  ██████╔╝
██║███╗██║██║██╔══╝  ██║╚════╝██║     ██╔══██╗██╔══██║██║     ██╔═██╗ ██╔══╝  ██╔══██╗
╚███╔███╔╝██║██║     ██║      ╚██████╗██║  ██║██║  ██║╚██████╗██║  ██╗███████╗██║  ██║
 ╚══╝╚══╝ ╚═╝╚═╝     ╚═╝       ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝
                                                        Coded By BlackHatHacker-Ankit
---------------------------------------------------------------------------------------`

export default function App() {
  const [booted, setBooted] = useState(false)

  const actionFor = (id) => {
    switch (id) {
      case 0: return 'Shows the author info screen'
      case 1: return 'Puts the wireless card into monitor mode'
      case 2: return 'Restores the card back to managed mode'
      case 3: return 'Lists nearby WiFi networks'
      case 4: return 'Captures a WPA handshake from a target network'
      case 5: return 'Opens the wireless tools installer submenu'
      case 6: return 'Cracks a captured handshake with rockyou.txt'
      case 7: return 'Cracks a captured handshake with a wordlist you choose'
      case 8: return 'Cracks a handshake by generating passwords on the fly'
      case 9: return 'Generates a custom password wordlist with crunch'
      case 10: return 'Opens the WPS attack submenu (Reaver, Bully, wifite, PixieWps)'
      case 11: return 'Finds nearby networks with WPS enabled'
      default: return ''
    }
  }

  return (
    <div className="app">
      <div className="scanlines" aria-hidden="true" />
      <header className="header">
        <div className="header-title">
          <span className="logo-dot" />
          Wifi-Hacking.py
          <span className="badge">WEB EDITION</span>
        </div>
        <div className="header-sub">Coded By BlackHatHacker-Ankit &middot; web port &middot; educational simulation</div>
      </header>

      <main className="layout">
        <section className="left">
          <pre className="banner">{BANNER}</pre>
          <p className="notice">
            This is a browser replica of the original Python tool. Every menu option, prompt and
            command from <strong>Wifi-Hacking.py</strong> is reproduced here — the tools it drives
            (aircrack-ng, airodump-ng, crunch, reaver...) need a WiFi adapter and a Linux system,
            so all output is a faithful simulation. For learning and demos only.
          </p>
          <div className="panel">
            <h2>Main Menu</h2>
            <p className="panel-hint">Click any option — it runs in the terminal, exactly like typing its number.</p>
            <div className="btn-grid">
              {OPTIONS.map((o) => (
                <button
                  key={o.id}
                  className={'menu-btn' + (o.id === 0 ? ' about-btn' : '')}
                  disabled={!booted}
                  title={actionFor(o.id)}
                >
                  <span className="num">{o.id === 0 ? '0' : o.id}</span>
                  <span className="lbl">{o.label}</span>
                  <span className="desc">{actionFor(o.id)}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="panel tools">
            <h2>Wireless Tools Installer</h2>
            <p className="panel-hint">
              The original option (5) lets you install 30+ security tools one by one — the buttons
              below open that same installer flow in the terminal.
            </p>
            <div className="chip-row">
              {['Aircrack-ng', 'Bully', 'Kismet', 'mdk3', 'PixieWPS', 'Reaver', 'wifite', 'airgeddon', 'wifite v2'].map((t) => (
                <span key={t} className="chip">{t}</span>
              ))}
              <span className="chip more">+ 25 more inside option (5)</span>
            </div>
          </div>
        </section>

        <section className="right">
          <div className="panel term-panel">
            <h2>Interactive Terminal</h2>
            <p className="panel-hint">
              Same prompts as the Python script. Answer in the input line, or use the buttons on
              the left for the main menu.
            </p>
            <Terminal onBootDone={() => setBooted(true)} />
          </div>
        </section>
      </main>

      <footer className="footer">
        Original tool by Ankit Kanojiya (BlackHatHacker-Ankit) &middot; web edition rebuilt for the
        browser &middot; use only for legal, authorized security testing and education.
      </footer>
    </div>
  )
}
