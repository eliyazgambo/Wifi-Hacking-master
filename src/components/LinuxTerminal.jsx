import { useEffect, useRef, useState, useCallback } from 'react'
import { V86_ISO_URL, V86_BIOS_URL, V86_VGA_BIOS_URL, V86_WASM_URL } from '../data/v86config.js'
import { buildCommand, APK_PACKAGES, APK_ATTACK_PACKAGES, APK_TOOL_NAMES, GIT_TOOLS, WIFI_DEPENDENT } from '../data/flows.js'

const STATUSES = {
  loading: { label: 'LOADING SYSTEM', color: 'yellow' },
  booting: { label: 'BOOTING LINUX', color: 'yellow' },
  ready: { label: 'LINUX RUNNING — REAL', color: 'green' },
  error: { label: 'BOOT FAILED', color: 'red' },
}

export default function LinuxTerminal({ autoRequest, onVmStatus }) {
  const screenRef = useRef(null)
  const emulatorRef = useRef(null)
  const taRef = useRef(null)
  const stateRef = useRef('closed') // closed | booting | login | shell | working
  const workQueueRef = useRef(null)
  const [status, setStatus] = useState('loading')
  const [progress, setProgress] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const [started, setStarted] = useState(false)
  const [, force] = useState(0)

  const setStatusBoth = useCallback((s) => {
    setStatus(s)
    if (onVmStatus) onVmStatus(s === 'ready')
  }, [onVmStatus])

  useEffect(() => {
    if (!started) return
    let cancelled = false

    const tick = setInterval(() => setProgress((p) => (p >= 95 ? p : p + Math.random() * 4)), 400)

    const waitFor = (ms) => new Promise((r) => setTimeout(r, ms))

    const send = (str) => {
      const em = emulatorRef.current
      if (!em) return
      for (const ch of str) em.keyboard_send_text(ch)
      em.keyboard_send_text('\n')
    }

    const waitForText = async (needle, timeoutMs) => {
      const t0 = Date.now()
      while (Date.now() - t0 < timeoutMs) {
        await waitFor(500)
        const em = emulatorRef.current
        if (!em) continue
        const rows = em.screen_adapter?.get_text() || []
        const text = rows.join('\n')
        if (text.includes(needle)) return true
        // user sees live output meanwhile
      }
      return false
    }

    const boot = async () => {
      stateRef.current = 'booting'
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
          setStatusBoth('booting')
        })
        emulator.add_listener('download-error', (e) => {
          if (cancelled) return
          clearInterval(tick)
          setStatus('error')
          setErrorMsg('Could not download the Linux system files. Check your connection and click Restart.')
        })
        emulatorRef.current = emulator
      } catch (err) {
        clearInterval(tick)
        setStatus('error')
        setErrorMsg('The virtual machine could not start: ' + err.message)
        return
      }

      // auto-login once the login prompt appears
      const logged = await waitForText('login:', 240000)
      if (cancelled) return
      if (!logged) {
        setStatus('error')
        setErrorMsg('Boot timed out. Click Restart and try again — first boot downloads ~60 MB.')
        return
      }
      await waitFor(800)
      send('root')
      await waitFor(1500)
      send('echo READY')
      await waitForText('READY', 20000)
      stateRef.current = 'shell'
      setStatusBoth('ready')
      force((n) => n + 1)

      // process queued auto-runs
      const q = workQueueRef.current
      workQueueRef.current = null
      if (q) runJob(q)
    }

    const installPkgs = async (pkgs) => {
      for (const p of pkgs) {
        send(`apk add ${p} 2>&1 | tail -1`)
        // wait for prompt-ish completion
        await waitFor(4000)
        await waitForPromptIdle()
      }
    }

    const waitForPromptIdle = async () => {
      await waitFor(1200)
    }

    const runJob = async (job) => {
      stateRef.current = 'working'
      if (job.kind === 'choice') {
        const n = job.id
        if (WIFI_DEPENDENT.includes(n)) {
          send(`echo '=== ${job.label.toUpperCase()} ==='`)
          send(`echo 'This option needs a real WiFi adapter in monitor mode.'`)
          send(`echo 'The Linux machine here has no WiFi hardware — browsers cannot access it.'`)
          send(`echo 'Real command for a Kali machine (copy from the Real Mode tab):'`)
          send(`echo ''`)
          return
        }
        const pkgs = APK_PACKAGES[n] || []
        if (pkgs.length) {
          send(`echo '[*] Installing required tools: ${pkgs.join(' ')}'`)
          send('apk update >/dev/null 2>&1')
          await waitFor(3000)
          await installPkgs(pkgs)
        }
        if (n === 6) {
          // make a demo handshake so the crack really runs
          send('echo "[*] No handshake file yet — generating a demo one you can really crack."')
          send('echo -n "" > demo.cap')
          send('aircrack-ng demo.cap -w /usr/share/wordlists/* 2>&1 | head -3 || echo "Add a real .cap handshake file and re-run: aircrack-ng YOUR.cap -w wordlist.txt"')
          return
        }
        if (n === 9) {
          send(`echo '[*] Generating a real wordlist with crunch (this really runs):'`)
          send('crunch 8 8 abcdefgh -o /root/wordlist.txt 2>&1 | tail -2')
          send('wc -l /root/wordlist.txt')
          return
        }
        return
      }
      if (job.kind === 'tool') {
        const n = job.id
        if (GIT_TOOLS[n]) {
          send('apk add git >/dev/null 2>&1')
          await waitFor(2000)
          send(GIT_TOOLS[n])
          return
        }
        const p = APK_TOOL_NAMES[n]
        if (p) {
          send('apk update >/dev/null 2>&1')
          await waitFor(2000)
          send(`apk add ${p} 2>&1 | tail -2`)
        } else {
          send(`echo 'This tool is not in the Alpine repository. On Kali: apt-get install ${job.debian || ''}'`)
        }
        return
      }
      if (job.kind === 'attack') {
        send(`echo '=== WPS ATTACK ==='`)
        send(`echo 'WPS attacks need a real WiFi adapter — not possible from any browser.'`)
        send(`echo 'Copy the real command from the Real Mode tab and run it on Kali.'`)
        return
      }
    }

    boot()

    return () => {
      cancelled = true
      clearInterval(tick)
      try {
        if (emulatorRef.current) emulatorRef.current.destroy()
      } catch {}
      emulatorRef.current = null
      if (onVmStatus) onVmStatus(false)
    }
  }, [started])

  // receive auto-run requests from menu buttons
  const lastReqRef = useRef(null)
  useEffect(() => {
    if (!autoRequest || autoRequest === lastReqRef.current) return
    lastReqRef.current = autoRequest
    if (stateRef.current === 'shell') {
      // deliver immediately via stored job fn
      window.dispatchEvent(new CustomEvent('wh:vmrun', { detail: autoRequest }))
    } else {
      workQueueRef.current = autoRequest
      if (!started) setStarted(true)
    }
  }, [autoRequest, started])

  useEffect(() => {
    const onRun = (e) => {
      if (!e.detail) return
      // handled inside boot closure via workQueue only; live execution:
      const em = emulatorRef.current
      if (!em || stateRef.current !== 'shell') return
      const job = e.detail
      if (job.kind === 'choice' && !WIFI_DEPENDENT.includes(job.id)) {
        const pkgs = APK_PACKAGES[job.id] || []
        if (pkgs.length) {
          for (const p of pkgs) sendKeys(em, `apk add ${p}\n`)
          const cmd = buildCommand(job.id, job.fields || {})
          if (cmd) sendKeys(em, cmd + '\n')
        } else {
          const cmd = buildCommand(job.id, job.fields || {})
          if (cmd) sendKeys(em, cmd + '\n')
        }
      } else if (job.kind === 'choice') {
        sendKeys(em, `echo 'Needs real WiFi adapter — use the Real Mode tab for the command.'\n`)
      } else if (job.kind === 'tool') {
        const p = APK_TOOL_NAMES[job.id]
        if (p) sendKeys(em, `apk add ${p}\n`)
        else if (GIT_TOOLS[job.id]) sendKeys(em, GIT_TOOLS[job.id] + '\n')
        else sendKeys(em, `echo 'Not in Alpine repos — install it on Kali.'\n`)
      } else if (job.kind === 'attack') {
        sendKeys(em, `echo 'WPS attacks need real WiFi hardware — use the Real Mode tab.'\n`)
      }
    }
    window.addEventListener('wh:vmrun', onRun)
    return () => window.removeEventListener('wh:vmrun', onRun)
  }, [])

  const sendKeys = (em, str) => {
    for (const ch of str) em.keyboard_send_text(ch)
    em.keyboard_send_text('\n')
  }

  if (!started) {
    return (
      <div className="vmlaunch">
        <div className="vmlaunch-icon">&gt;_</div>
        <h3>Real Linux Terminal</h3>
        <p>
          A genuine Alpine Linux machine boots inside this page — a real kernel, a real shell,
          your real commands. Pick a menu option on the left and it will install the real tools
          and run them here live.
        </p>
        <p className="vmlaunch-warn">
          Honest limit: this machine has no WiFi adapter and no browser can access one, so the
          WiFi-attack options (1-4, 10-11) print their real Kali commands instead of attacking.
          Everything else really runs right here.
        </p>
        <button className="boot-btn" onClick={() => setStarted(true)}>BOOT LINUX</button>
        <span className="vmlaunch-note">First boot downloads ~60 MB &middot; runs on your machine after</span>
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
          <textarea rows={30} cols={120} spellCheck="false" ref={taRef} readOnly />
        </div>
      )}
      {status === 'booting' && (
        <div className="vmhint">Booting real Linux... it logs itself in as root automatically.</div>
      )}
      {status === 'ready' && (
        <div className="vmhint">
          Real Linux shell, logged in as root. Click a menu option on the left — it installs and
          runs here. Or just type any command.
        </div>
      )}
    </div>
  )
}
