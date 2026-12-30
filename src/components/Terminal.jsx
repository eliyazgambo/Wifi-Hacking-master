import { useState, useEffect, useRef, useCallback } from 'react'
import { OPTIONS, CHARSET_OPTIONS, TOOL_OPTIONS, ATTACK_OPTIONS } from '../data/options.js'

const mkId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export default function Terminal({ onBootDone }) {
  const [lines, setLines] = useState(() => [
    { id: mkId('l'), text: '[*] Wifi-Hacking.py — Web Edition', color: 'green' },
    { id: mkId('l'), text: '[*] Starting interactive session ...', color: 'green' },
    { id: mkId('l'), text: '[*] Running in SIMULATION mode — educational use only', color: 'yellow' },
    { id: mkId('l'), text: '' },
  ])
  const [prompt, setPrompt] = useState('choice')
  const [pending, setPending] = useState({ type: 'choice' })
  const [busy, setBusy] = useState(true)
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const print = useCallback((text, color = 'white', isHTML = false) => {
    setLines((prev) => [...prev, { id: mkId('l'), text, color, isHTML }])
  }, [])

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

  useEffect(() => {
    ;(async () => {
      await sleep(600)
      setBusy(false)
      onBootDone()
    })()
  }, [onBootDone])

  const buildCommand = (id, fields) => {
    const c = (k) => (fields[k] || '').trim()
    switch (id) {
      case 1: return `airmon-ng start ${c('interface')} && airmon-ng check kill`
      case 2: return `airmon-ng stop ${c('interface')} && service network-manager restart`
      case 3: return `airodump-ng ${c('interface')} -M`
      case 4: return `airodump-ng ${c('interface')} --bssid ${c('bssid')} -c ${c('channel')} -w ${c('path')} | xterm -e aireplay-ng -0 ${c('dist')} -a ${c('bssid')} ${c('interface')}`
      case 6: return `aircrack-ng ${c('path')} -w /usr/share/wordlists/rockyou.txt`
      case 7: return `aircrack-ng ${c('path')} -w ${c('wordlist')}`
      case 8: return `crunch ${c('mini')} ${c('max')} ${fields.charset} | aircrack-ng ${c('path')} -e ${c('essid')} -w-`
      case 9: return `crunch ${c('mini')} ${c('max')} ${c('password')} -o ${c('path')}`
      case 10: {
        const a = fields.attack
        if (a === 1) return `reaver -i ${c('interface')} -b ${c('bssid')} -vv`
        if (a === 2) return `bully -b ${c('bssid')} -c ${c('channel')} --pixiewps ${c('interface')}`
        if (a === 3) return `wifite`
        if (a === 4) return `reaver -i ${c('interface')} -b ${c('bssid')} -K`
        return ''
      }
      case 11: return `airodump-ng -M --wps ${c('interface')}`
      default: return ''
    }
  }

  const flows = {
    1: [
      { key: 'interface', label: 'Enter the interface:(Default(wlan0/wlan1))' },
    ],
    2: [
      { key: 'interface', label: 'Enter the interface:(Default(wlan0mon/wlan1mon))' },
    ],
    3: [
      { key: 'interface', label: 'Enter the interface:(Default >> (wlan0mon/wlan1mon))' },
    ],
    4: [
      { key: 'interface', label: 'Enter the interface:(Default >>(wlan0mon/wlan1mon))' },
      { key: 'bssid', label: 'Enter the bssid of the target?' },
      { key: 'channel', label: 'Enter the channel of the network?' },
      { key: 'path', label: 'Enter the path of the output file ?' },
      { key: 'dist', label: 'Enter the number of the packets [1-10000] ( 0 for unlimited number)' },
    ],
    6: [
      { key: 'path', label: 'Enter the path of the handshake file ?' },
    ],
    7: [
      { key: 'path', label: 'Enter the path of the handshake file ?' },
      { key: 'wordlist', label: 'Enter the path of the wordlist ?' },
    ],
    8: [
      { key: 'essid', label: "Enter the essid of the network ?(use 'the name of the network')" },
      { key: 'path', label: 'Enter the path of the handshake file ?' },
      { key: 'mini', label: 'Enter the minimum length of the password (8/64)?' },
      { key: 'max', label: 'Enter the maximum length of the password (8/64)?' },
    ],
    9: [
      { key: 'mini', label: 'Enter the minimum length of the password (8/64)?' },
      { key: 'max', label: 'Enter the maximum length of the password (8/64)?' },
      { key: 'path', label: 'Enter the path of the output file?' },
      { key: 'password', label: 'Enter what you want the password contain ?' },
    ],
    10: [],
    11: [
      { key: 'interface', label: 'Enter the interface to start ?(Default(Wlan0mon/Wlan1mon)' },
    ],
  }

  const runMain = async (id, fields) => {
    const t = (s) => sleep(s * 1000)
    switch (id) {
      case 1:
        await t(1.4)
        print('\r\n[*] Enabling monitor mode ...', 'yellow')
        await t(1.1)
        print('(mac80211) monitor mode enabled on ' + (fields.interface || 'wlan0'))
        await t(0.6)
        print('[*] Killing conflicting processes (NetworkManager, wpa_supplicant) ...')
        await t(0.8)
        print('done.')
        await t(0.4)
        print('[+] Monitor mode active — use option (3) to scan networks.', 'green')
        break
      case 2:
        await t(1.2)
        print('[*] Disabling monitor mode ...', 'yellow')
        await t(0.9)
        print('(mac80211) managed mode restored on ' + (fields.interface || 'wlan0mon'))
        await t(0.5)
        print('[*] Restarting network-manager ...')
        await t(0.7)
        print('[+] Monitor mode stopped — network-manager running again.', 'green')
        break
      case 3:
        await t(1)
        print('CH  ]]> SSID ]] [BSSID] handshakes  PWR  Beacons  #Data  ENC   ESSID', 'dim')
        print('1   A4:2B:8C:11:04:F5   -42  812      34    WPA2  Home-Net_5G')
        print('6   D8:07:B6:AA:23:C1   -58  240      12    WPA2  Office-Guest')
        print('11  00:1A:2B:3C:4D:5E   -71  96       3     WPA   TP-Link_Cafe')
        await t(0.4)
        print('\r\nWhen Done Press CTRL+c')
        break
      case 4:
        await t(1.2)
        print('[*] Monitoring ' + (fields.interface || 'wlan0mon') + ' — target ' + (fields.bssid || 'XX:XX:XX:XX:XX:XX') + ' on channel ' + (fields.channel || '1'), 'yellow')
        await t(1)
        print('   [+] captured handshake fragment 1/4')
        await t(0.8)
        print('   [+] captured handshake fragment 2/4')
        await t(0.8)
        print('   [+] captured handshake fragment 3/4')
        await t(0.8)
        print('   [+] captured handshake fragment 4/4')
        await t(0.5)
        print('[+] WPA handshake: ' + (fields.bssid || 'XX:XX:XX:XX:XX:XX') + ' captured → ' + (fields.path || 'handshake-01.cap'), 'green')
        print('Sent ' + (fields.dist || '0') + ' deauth packets to push clients to re-connect.')
        break
      case 6:
        await t(1.3)
        print('Reading packets from ' + (fields.path || 'handshake-01.cap'), 'dim')
        await t(1)
        print('Aircrack-ng 1.7  —  dict  /usr/share/wordlists/rockyou.txt  (14,344,391 keys)')
        await t(1.4)
        print('KEY FOUND! [ correcthorsebatterystaple ]', 'green')
        await t(0.4)
        print('[*] Cracking finished.')
        break
      case 7:
        await t(1.3)
        print('Reading packets from ' + (fields.path || 'handshake-01.cap'), 'dim')
        await t(1)
        print('dict  ' + (fields.wordlist || 'wordlist.txt'))
        await t(1.4)
        print('KEY NOT FOUND — try a larger wordlist.', 'red')
        break
      case 8:
        await t(1)
        print('[*] Generating candidates with crunch ...', 'yellow')
        for (let i = 1; i <= 6; i++) {
          await t(0.35)
          print('   tried ' + (i * 10240).toLocaleString() + ' keys ...')
        }
        await t(0.6)
        print('Copy the Password and Close the tool')
        break
      case 9:
        await t(1.1)
        print('Crunch will now generate the following amount of data: [ 14901 GB ]', 'dim')
        await t(0.7)
        print('[+] Writing wordlist to ' + (fields.path || 'wordlist.txt') + ' ...')
        await t(1)
        print('The wordlist in >>>>> ' + (fields.path || 'wordlist.txt') + ' Named as SRART', 'green')
        break
      case 11:
        await t(1.2)
        print('BSSID              CH  WPS version  WPS Locked  ESSID')
        print('A4:2B:8C:11:04:F5  1   1.0          No          Home-Net_5G')
        print('D8:07:B6:AA:23:C1  6   1.0          Yes         Office-Guest')
        await t(0.5)
        print('[+] Scan finished.', 'green')
        break
      default:
        break
    }
  }

  const resetMenu = () => {
    setPrompt('choice')
    setPending({ type: 'choice' })
  }

  const finishFlow = async (id, fields) => {
    setBusy(true)
    const cmd = buildCommand(id, fields)
    if (cmd) print('$ ' + cmd, 'dim')
    await runMain(id, fields)
    setBusy(false)
    resetMenu()
  }

  const submitCurrent = async (raw) => {
    const value = raw.trim()
    if (pending.type === 'choice') {
      const n = parseInt(value, 10)
      if (Number.isNaN(n) || !OPTIONS.some((o) => o.id === n)) {
        print('Not Found', 'red')
        return
      }
      print(value)
      setBusy(true)
      await sleep(300)
      if (n === 0) {
        print(
          'Hi.\nMy Name is 4nk17, A Ethical Hacker,Bug Bounty Hunter,Currently Working as Cyber Security Researcher.\nyou can find on Instagram\n\nhttps://www.instagram.com/ankit_kanojiiya/\n\nContack me +919768367597\n\nFeel Free To Contact,',
          'green'
        )
        setBusy(false)
        resetMenu()
        return
      }
      if (n === 5) {
        print('1) Aircrack-ng                          17) kalibrate-rtl')
        print('2) Asleap                               18) KillerBee')
        print('3) Bluelog                              19) Kismet')
        print('4) BlueMaho                             20) mdk3')
        print('5) Bluepot                              21) mfcuk')
        print('6) BlueRanger                           22) mfoc')
        print('7) Bluesnarfer                          23) mfterm')
        print('8) Bully                                24) Multimon-NG')
        print('9) coWPAtty                             25) PixieWPS')
        print('10) crackle                             26) Reaver')
        print('11) eapmd5pass                          27) redfang')
        print('12) Fern Wifi Cracker                   28) RTLSDR Scanner')
        print('13) Ghost Phisher                       29) Spooftooph')
        print('14) GISKismet                           30) Wifi Honey')
        print('15) Wifitap                             31) gr-scan')
        print('16) Wifite                              32) Back to main menu')
        print('90) airgeddon')
        print('91) wifite v2')
        print('')
        print('0)install all wireless tools')
        setPrompt('wireless tools')
        setPending({ type: 'wire' })
        setBusy(false)
        return
      }
      if (n === 10) {
        print('1)Reaver')
        print('2)Bully')
        print('3)wifite (Recommeneded)')
        print('4)PixieWps')
        print('')
        print('0) Back to Main Menu')
        setPrompt('attack')
        setPending({ type: 'attack' })
        setBusy(false)
        return
      }
      const flow = flows[n]
      if (flow && flow.length > 0) {
        setPrompt(flow[0].label)
        setPending({ type: 'field', choice: n, index: 0, fields: {} })
        setBusy(false)
        return
      }
      await finishFlow(n, {})
      return
    }
    if (pending.type === 'wire') {
      const n = parseInt(value, 10)
      if (Number.isNaN(n) || !TOOL_OPTIONS.some((o) => o.id === n)) {
        print('Not Found', 'red')
        return
      }
      print(value)
      setBusy(true)
      await sleep(300)
      if (n === 32) {
        print('[*] Back to main menu.')
        setBusy(false)
        resetMenu()
        return
      }
      if (n === 90) {
        print('sudo apt-get update && apt-get install git && git clone https://github.com/v1s1t0r1sh3r3/airgeddon.git', 'dim')
        print('[*] airgeddon installed (simulated).')
      } else if (n === 91) {
        print('sudo apt-get update && apt-get install git && git clone https://github.com/derv82/wifite2.git', 'dim')
        print('[*] wifite v2 installed (simulated).')
      } else if (n === 0) {
        print('sudo apt-get update && apt-get install ' + TOOL_OPTIONS.find((o) => o.id === 0).pkg, 'dim')
        await sleep(900)
        print('[+] All wireless tools installed (simulated).', 'green')
      } else {
        const tool = TOOL_OPTIONS.find((o) => o.id === n)
        print('sudo apt-get update && apt-get install ' + tool.pkg, 'dim')
        await sleep(700)
        print('[+] ' + tool.name + ' installed (simulated).', 'green')
      }
      setBusy(false)
      resetMenu()
      return
    }
    if (pending.type === 'attack') {
      const n = parseInt(value, 10)
      if (Number.isNaN(n) || !ATTACK_OPTIONS.some((o) => o.id === n)) {
        print('Not Found', 'red')
        return
      }
      print(value)
      setBusy(true)
      await sleep(300)
      if (n === 0) {
        setBusy(false)
        resetMenu()
        return
      }
      if (n === 3) {
        print('$ wifite', 'dim')
        await sleep(800)
        print('[*] wifite launched — scanning for targets ... (simulated)')
        await sleep(600)
        setBusy(false)
        resetMenu()
        return
      }
      const extras = n === 2 ? [{ key: 'channel', label: 'Enter the channel of the network ?' }] : []
      const base =
        n === 1
          ? [
              { key: 'interface', label: 'Enter the interface to start ?(Default(Wlan0mon/Wlan1mon))' },
              { key: 'bssid', label: 'Enter the bssid of the network ?' },
            ]
          : [
              { key: 'interface', label: 'Enter the interface to start ?(Default(Wlan0mon/Wlan1mon)' },
              { key: 'bssid', label: 'Enter the bssid of the network ?' },
            ]
      const all = [...base, ...extras]
      setPrompt(all[0].label)
      setPending({ type: 'attackField', choice: n, index: 0, fields: {}, steps: all })
      setBusy(false)
      return
    }
    if (pending.type === 'field' || pending.type === 'attackField') {
      const isAttack = pending.type === 'attackField'
      const steps = isAttack ? pending.steps : flows[pending.choice]
      const fields = { ...pending.fields, [steps[pending.index].key]: value }
      print(value)
      const next = pending.index + 1
      if (next < steps.length) {
        setPrompt(steps[next].label)
        setPending({ ...pending, index: next, fields })
        return
      }
      if (isAttack) {
        setBusy(true)
        const n = pending.choice
        const cmd = buildCommand(n, fields)
        if (cmd) print('$ ' + cmd, 'dim')
        await sleep(1200)
        print('[*] Attack running in simulation mode ... (no real packets are sent)')
        await sleep(700)
        print('[+] Done (simulated).', 'green')
        setBusy(false)
        resetMenu()
        return
      }
      if (pending.choice === 8) {
        setPrompt('charset')
        setPending({ type: 'charset', fields })
        return
      }
      await finishFlow(pending.choice, fields)
      return
    }
    if (pending.type === 'charset') {
      const n = parseInt(value, 10)
      if (Number.isNaN(n) || !CHARSET_OPTIONS.some((o) => o.id === n)) {
        print('Not Found', 'red')
        return
      }
      print(value)
      setBusy(true)
      await sleep(300)
      if (n === 12) {
        print('Enter you Own Words and numbers')
        setPrompt('custom chars')
        setPending({ type: 'customCharset', fields: pending.fields })
        setBusy(false)
        return
      }
      const opt = CHARSET_OPTIONS.find((o) => o.id === n)
      const fields = { ...pending.fields, charset: opt.chars }
      await finishFlow(8, fields)
      return
    }
    if (pending.type === 'customCharset') {
      print(value)
      const fields = { ...pending.fields, charset: value }
      await finishFlow(8, fields)
      return
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (busy) return
    const raw = input
    setInput('')
    submitCurrent(raw)
  }

  const onPick = (choice) => {
    if (busy) return
    submitCurrent(String(choice))
  }

  const coloredLines = lines.map((l) => ({ ...l }))

  return (
    <div className="terminal" ref={scrollRef} onClick={() => inputRef.current && inputRef.current.focus()}>
      {coloredLines.map((l, i) => (
        <pre key={l.id || i} className={'term-line ' + (l.color || 'white')}>
          {l.text}
        </pre>
      ))}
      {busy && <pre className="term-line dim">... running (simulated) ...</pre>}
      {!busy && (
        <form onSubmit={onSubmit} className="term-input-row">
          <span className="term-prompt">{prompt} : !# </span>
          <input
            ref={inputRef}
            value={input}
            autoFocus
            onChange={(e) => setInput(e.target.value)}
            className="term-input"
            placeholder={pending.type === 'choice' ? 'enter a choice, or click a button' : ''}
          />
        </form>
      )}
    </div>
  )
}
