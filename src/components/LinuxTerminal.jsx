import { useEffect, useRef, useState } from 'react'
import { V86_ISO_URL, V86_BIOS_URL, V86_VGA_BIOS_URL, V86_WASM_URL } from '../data/v86config.js'

const STATUSES = {
  loading: { label: 'LOADING SYSTEM', color: 'yellow' },
  booting: { label: 'BOOTING LINUX', color: 'yellow' },
  ready: { label: 'LINUX RUNNING — REAL', color: 'green' },
  error: { label: 'BOOT FAILED', color: 'red' },
}

export default function LinuxTerminal() {
  const screenRef = useRef(null)
  const emulatorRef = useRef(null)
  const [status, setStatus] = useState('loading')
  const [progress, setProgress] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (!started) return
    let cancelled = false

    const tick = setInterval(() => {
      setProgress((p) => (p >= 95 ? p : p + Math.random() * 4))
    }, 400)

    const boot = () => {
      try {
        const emulator = new window.V86({
          wasm_path: V86_WASM_URL,
          screen_container: screenRef.current,
          bios: { url: V86_BIOS_URL },
          vga_bios: { url: V86_VGA_BIOS_URL },
          cdrom: { url: V86_ISO_URL },
          memory_size: 512 * 1024 * 1024,
          vga_memory_size: 8 * 1024 * 1024,
          boot_order: '0x123',
          autostart: true,
          disable_speaker: true,
        })
        emulator.add_listener('emulator-ready', () => {
          if (cancelled) return
          clearInterval(tick)
          setProgress(100)
          setStatus('booting')
        })
        emulator.add_listener('download-error', (e) => {
          if (cancelled) return
          clearInterval(tick)
          setStatus('error')
          setErrorMsg(
            'Could not download the Linux system files (' +
              (e && e.file ? e.file : 'network') +
              '). Check your internet connection and click BOOT again.'
          )
        })
        emulatorRef.current = emulator
      } catch (err) {
        clearInterval(tick)
        setStatus('error')
        setErrorMsg('The virtual machine could not start: ' + err.message)
      }
    }

    const pollBoot = setInterval(() => {
      const el = screenRef.current
      if (!el) return
      const text = el.innerText || ''
      if (text.includes('login:')) {
        clearInterval(pollBoot)
        setStatus('ready')
      }
    }, 1500)

    boot()

    return () => {
      cancelled = true
      clearInterval(tick)
      clearInterval(pollBoot)
      try {
        if (emulatorRef.current) emulatorRef.current.destroy()
      } catch {}
      emulatorRef.current = null
    }
  }, [started])

  if (!started) {
    return (
      <div className="vmlaunch">
        <div className="vmlaunch-icon">></div>
        <h3>Real Linux Terminal</h3>
        <p>
          This boots a genuine Alpine Linux machine inside this page using a WebAssembly PC
          emulator — a real kernel, a real shell, your real commands. Nothing is faked here.
        </p>
        <p className="vmlaunch-warn">
          What still cannot happen here: this virtual machine has no WiFi adapter and no monitor
          mode, so WiFi attacking tools (airodump-ng, aircrack-ng against a real network) cannot
          work inside a browser. Use the Real Mode commands from the left panel on a Kali machine
          with a WiFi adapter for that. Everything else — the whole Linux environment, apt
          installs, file tools, crunch, aircrack against test files — runs right here.
        </p>
        <button className="boot-btn" onClick={() => setStarted(true)}>
          BOOT LINUX
        </button>
        <span className="vmlaunch-note">Downloads ~60 MB system image on first boot</span>
      </div>
    )
  }

  const st = STATUSES[status]

  return (
    <div className="vmwrap">
      <div className="vmbar">
        <span className={'vmstatus ' + st.color}>
          <span className="vmstatus-dot" />
          {st.label}
        </span>
        {status !== 'ready' && status !== 'error' && (
          <span className="vmprogress">
            <span className="vmprogress-bar" style={{ width: progress + '%' }} />
          </span>
        )}
        <button
          className="vmreset"
          onClick={() => {
            setStatus('loading')
            setProgress(0)
            setStarted(false)
            setTimeout(() => setStarted(true), 50)
          }}
        >
          Restart
        </button>
      </div>
      {status === 'error' ? (
        <div className="vmerror">{errorMsg}</div>
      ) : (
        <div className="vmscreen" ref={screenRef}>
          <div style={{ display: 'none' }} dangerouslySetInnerHTML={{ __html: '' }} />
        </div>
      )}
      {status === 'booting' && (
        <div className="vmhint">
          Linux is booting... when you see <strong>localhost login:</strong> type{' '}
          <strong>root</strong> and press Enter.
        </div>
      )}
      {status === 'ready' && (
        <div className="vmhint">
          You are at a real Linux shell. Try: <strong>apk update</strong> or{' '}
          <strong>apk add aircrack-ng crunch</strong> (needs internet setup first, see the setup
          script in the left panel).
        </div>
      )}
    </div>
  )
}
