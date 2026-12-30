import { useState } from 'react'
import Terminal from './components/Terminal.jsx'
import LinuxTerminal from './components/LinuxTerminal.jsx'
import Codes from './components/Codes.jsx'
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

const TABS = [
  { id: 'linux', label: 'Linux Terminal' },
  { id: 'real', label: 'Real Mode Commands' },
  { id: 'codes', label: 'Codes' },
]

export default function App() {
  const [booted, setBooted] = useState(false)
  const [tab, setTab] = useState('linux')
  const [vmReady, setVmReady] = useState(false)
  const [autoRequest, setAutoRequest] = useState(null)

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

  const runInVm = (job) => {
    setTab('linux')
    // bump object identity so the same choice can be re-clicked
    setAutoRequest((prev) => ({ ...prev, ...job, _seq: (prev?._seq || 0) + 1 }))
  }

  const onMenuPick = (o) => {
    if (o.id === 0) {
      setTab('real')
      window.dispatchEvent(new CustomEvent('wh:choice', { detail: String(o.id) }))
      return
    }
    runInVm({ kind: 'choice', id: o.id, label: o.label })
  }

  return (
    <div className="app">
      <div className="scanlines" aria-hidden="true" />
      <header className="header">
        <div className="header-title">
          <span className="logo-dot" />
          Wifi-Hacking.py
          <span className="badge">ONLINE LAB</span>
        </div>
        <div className="header-sub">Coded By BlackHatHacker-Ankit &middot; real Linux in your browser</div>
      </header>

      <main className="layout">
        <section className="left">
          <pre className="banner">{BANNER}</pre>
          <div className="panel">
            <h2>Main Menu</h2>
            <p className="panel-hint">
              Click an option and the Linux machine on the right installs the real tools and runs
              the real commands — live. WiFi-hardware options show their real Kali commands
              instead (no browser has WiFi access).
            </p>
            <div className="btn-grid">
              {OPTIONS.map((o) => (
                <button
                  key={o.id}
                  className={'menu-btn' + (o.id === 0 ? ' about-btn' : '')}
                  onClick={() => onMenuPick(o)}
                >
                  <span className="num">{o.id === 0 ? '0' : o.id}</span>
                  <span className="lbl">{o.label}</span>
                  <span className="desc">{actionFor(o.id)}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="right">
          <div className="tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={'tab' + (tab === t.id ? ' active' : '')}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'linux' && (
            <div className="panel term-panel">
              <h2>Live Linux Machine</h2>
              <p className="panel-hint">
                {vmReady
                  ? 'Linux is up. Menu options now install and run their real commands here.'
                  : 'Boot it, then menu options run here automatically.'}
              </p>
              <LinuxTerminal autoRequest={autoRequest} onVmStatus={setVmReady} />
            </div>
          )}

          {tab === 'real' && (
            <div className="panel term-panel">
              <h2>Real Mode Commands</h2>
              <p className="panel-hint">
                The original prompts build the real command for each option — copy it into a Kali
                terminal (root, with a WiFi adapter) and it runs for real.
              </p>
              <Terminal onBootDone={() => setBooted(true)} />
            </div>
          )}

          {tab === 'codes' && (
            <div className="panel term-panel">
              <h2>Codes — Original Source</h2>
              <p className="panel-hint">
                The complete, unmodified Python source from your zip. Copy it or download it, then
                run <strong>python3 Wifi-Hacking.py</strong> on Kali Linux.
              </p>
              <Codes />
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        Original tool by Ankit Kanojiya (BlackHatHacker-Ankit) &middot; Linux runs in-browser via
        WebAssembly &middot; use only for legal, authorized security testing and education.
      </footer>
    </div>
  )
}
