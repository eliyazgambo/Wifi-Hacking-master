import { useEffect, useRef, useState, useCallback } from 'react'
import { V86_ISO_URL, V86_BIOS_URL, V86_VGA_BIOS_URL, V86_WASM_URL, V86_NETWORK_RELAY } from '../data/v86config.js'
import { buildCommand, APK_PACKAGES, APK_TOOL_NAMES, GIT_TOOLS, WIFI_DEPENDENT } from '../data/flows.js'

const STATUSES = {
  loading: { label: 'LOADING SYSTEM', color: 'yellow' },
  booting: { label: 'BOOTING LINUX', color: 'yellow' },
  ready: { label: 'LINUX RUNNING — REAL', color: 'green' },
  error: { label: 'BOOT FAILED', color: 'red' },
}

export default function LinuxTerminal({ autoRequest, onVmStatus }) {
  const screenRef = useRef(null)
  const emulatorRef = useRef(null)
  const stateRef = useRef('closed') // closed | booting | shell
  const workQueueRef = useRef(null)
  const [status, setStatus] = useState('loading')
  const [progress, setProgress] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const [started, setStarted] = useState(false)

  const setStatusBoth = useCallback((s) => {
    setStatus(s)
    if (onVmStatus) onVmStatus(s === 'ready')
  }, [onVmStatus])

  useEffect(() => {
    if (!started) return
    let cancelled = false

    const tick = setInterval(() => setProgress((p) => (p >= 95 ? p : p + Math.random() * 4)), 400)

    const waitFor = (ms) => new Promise((r) => setTimeout(r, ms))

    const screenText = () => {
      const em = emulatorRef.current
      if (!em || !em.screen_adapter || typeof em.screen_adapter.get_text_screen !== 'function') return ''
      try {
        return em.screen_adapter.get_text_screen().map((r) => r.replace(/\x1b\[[0-9;]*m/g, '')).join('\n')
      } catch {
        return ''
      }
    }

    const send = async (str) => {
      const em = emulatorRef.current
      if (!em) return
      await em.keyboard_send_text(str)
      await em.keyboard_send_text('\n')
    }

    const waitForText = async (needle, timeoutMs) => {
      const t0 = Date.now()
      while (Date.now() - t0 < timeoutMs) {
        await waitFor(500)
        if (cancelled) return false
        if (screenText().includes(needle)) return true
      }
      return false
    }

    const runJob = async (job) => {
      stateRef.current = 'working'
      try {
        if (job.kind === 'choice') {
          const n = job.id
          if (WIFI_DEPENDENT.includes(n)) {
            await send(`clear && echo '=== ${n}: ${job.label} ==='`)
            await waitFor(500)
            await send(`echo 'This option needs a real WiFi adapter in monitor mode.'`)
            await send(`echo 'No browser can reach WiFi hardware, so run this real command on Kali:'`)
            await send(`echo ''`)
            return
          }
          const pkgs = APK_PACKAGES[n] || []
          await send(`clear && echo '=== ${n}: ${job.label} ==='`)
          if (pkgs.length) {
            await send(`echo '[*] Installing real tools: ${pkgs.join(' ')}'`)
            await send('apk update && ' + pkgs.map((p) => `apk add ${p}`).join(' && '))
            // wait for the install to finish (prompt returns)
            await waitForText('localhost:~#', 240000)
            await waitFor(1000)
          }
          if (n === 9) {
            await send(`echo '[*] Running crunch — generating a real wordlist file:'`)
            await send('crunch 8 8 abcdefgh -o /root/wordlist.txt && echo "--- result:" && wc -l /root/wordlist.txt && head -3 /root/wordlist.txt')
            return
          }
          if (n === 6 || n === 7 || n === 8) {
            await send(`echo 'Cracking needs a handshake .cap file. Create one on Kali, then run:'`)
            await send(`echo '  ${buildCommand(n, job.fields || {}).replace(/'/g, "'\\''")}'`)
            await send(`echo '(or place your .cap in /root and run it here for real)'`)
            return
          }
          return
        }
        if (job.kind === 'tool') {
          const n = job.id
          await send(`clear`)
          if (GIT_TOOLS[n]) {
            await send('apk add git && ' + GIT_TOOLS[n])
            return
          }
          const p = APK_TOOL_NAMES[n]
          if (p) {
            await send('apk update && apk add ' + p)
          } else {
            await send(`echo 'This tool is not in the Alpine repository. On Kali install it with:'`)
            await send(`echo '  apt-get install ${job.debian || ''}'`)
          }
          return
        }
        if (job.kind === 'attack') {
          await send(`clear && echo '=== WPS ATTACK ==='`)
          await send(`echo 'WPS attacks need a real WiFi adapter — impossible from any browser.'`)
          await send(`echo 'Copy the real command from the Real Mode tab and run it on Kali.'`)
          return
        }
      } finally {
        stateRef.current = 'shell'
      }
    }

    const boot = async () => {
      stateRef.current = 'booting'
      let emulator
      try {
        emulator = new window.V86({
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
          net_device: { type: 'ne2k', relay_url: V86_NETWORK_RELAY },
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
          setErrorMsg(
            'Could not download the Linux system files (' +
              (e && e.file ? e.file : 'network') +
              '). Check your connection and click Restart.'
          )
        })
        emulatorRef.current = emulator
      } catch (err) {
        clearInterval(tick)
        setStatus('error')
        setErrorMsg('The virtual machine could not start: ' + err.message)
        return
      }

      const logged = await waitForText('login:', 300000)
      if (cancelled) return
      if (!logged) {
        setStatus('error')
        setErrorMsg('Boot timed out. Click Restart and try again — first boot loads ~50 MB.')
        return
      }
      await waitFor(1000)
      await send('root')
      await waitForText('~#', 30000)
      await waitFor(800)
      stateRef.current = 'shell'
      setStatusBoth('ready')

      const q = workQueueRef.current
      workQueueRef.current = null
      if (q) runJob(q)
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

  // auto-run requests from menu buttons
  const lastSeqRef = useRef(0)
  useEffect(() => {
    if (!autoRequest) return
    const seq = autoRequest._seq || 0
    if (seq <= lastSeqRef.current) return
    lastSeqRef.current = seq
    if (stateRef.current === 'shell') {
      const runNow = async () => {
        // replicate runJob for the live path
        const job = autoRequest
        const em = emulatorRef.current
        if (!em) return
        if (job.kind === 'choice') {
          const n = job.id
          if (WIFI_DEPENDENT.includes(n)) {
            await em.keyboard_send_text(`clear && echo '=== ${n}: ${job.label} ==='\n`)
            await new Promise((r) => setTimeout(r, 500))
            await em.keyboard_send_text(`echo 'Needs a real WiFi adapter — run the real command from the Real Mode tab on Kali.'\n`)
            return
          }
          const pkgs = APK_PACKAGES[n] || []
          await em.keyboard_send_text(`clear && echo '=== ${n}: ${job.label} ==='\n`)
          if (pkgs.length) {
            await em.keyboard_send_text(`echo '[*] Installing real tools: ${pkgs.join(' ')}'\n`)
            await em.keyboard_send_text('apk update && ' + pkgs.map((p) => `apk add ${p}`).join(' && ') + '\n')
          }
          if (n === 9) {
            await new Promise((r) => setTimeout(r, 8000))
            await em.keyboard_send_text(`crunch 8 8 abcdefgh -o /root/wordlist.txt && echo "--- result:" && wc -l /root/wordlist.txt && head -3 /root/wordlist.txt\n`)
          }
          return
        }
        if (job.kind === 'tool') {
          const p = APK_TOOL_NAMES[job.id]
          if (p) await em.keyboard_send_text(`apk add ${p}\n`)
          else if (GIT_TOOLS[job.id]) await em.keyboard_send_text('apk add git && ' + GIT_TOOLS[job.id] + '\n')
          else await em.keyboard_send_text(`echo 'Not in Alpine repos — install it on Kali with apt-get.'\n`)
          return
        }
        if (job.kind === 'attack') {
          await em.keyboard_send_text(`echo 'WPS attacks need real WiFi hardware — use the Real Mode tab for the command.'\n`)
        }
      }
      runNow()
    } else {
      workQueueRef.current = autoRequest
      if (!started) setStarted(true)
    }
  }, [autoRequest, started])

  if (!started) {
    return (
      <div className="vmlaunch">
        <div className="vmlaunch-icon">&gt;_</div>
        <h3>Real Linux Terminal</h3>
        <p>
          A genuine Alpine Linux machine boots inside this page — a real kernel, a real shell,
          your real commands. Pick a menu option on the left and it installs the real tools and
          runs them here, live.
        </p>
        <p className="vmlaunch-warn">
          Honest limit: this machine has no WiFi adapter and no browser can access one, so the
          WiFi-attack options (1-4, 10-11) print their real Kali commands instead of attacking.
          Everything else really runs right here.
        </p>
        <button className="boot-btn" onClick={() => setStarted(true)}>BOOT LINUX</button>
        <span className="vmlaunch-note">First boot loads ~50 MB &middot; then runs entirely on your machine</span>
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
          <textarea rows={30} cols={110} spellCheck="false" readOnly />
        </div>
      )}
      {status === 'booting' && (
        <div className="vmhint">Booting real Linux... it logs itself in as root automatically.</div>
      )}
      {status === 'ready' && (
        <div className="vmhint">
          Real Linux shell, logged in as root. Click a menu option on the left — it installs and
          runs here for real. Or type any command yourself.
        </div>
      )}
    </div>
  )
}
