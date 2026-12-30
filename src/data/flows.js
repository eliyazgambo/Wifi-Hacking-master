// Shared flows + real command builder (no sudo — the Linux VM runs as root).
// The Real Mode terminal prepends sudo for Kali.

export const FLOWS = {
  1: [{ key: 'interface', label: 'Enter the interface:(Default(wlan0/wlan1))' }],
  2: [{ key: 'interface', label: 'Enter the interface:(Default(wlan0mon/wlan1mon))' }],
  3: [{ key: 'interface', label: 'Enter the interface:(Default >> (wlan0mon/wlan1mon))' }],
  4: [
    { key: 'interface', label: 'Enter the interface:(Default >>(wlan0mon/wlan1mon))' },
    { key: 'bssid', label: 'Enter the bssid of the target?' },
    { key: 'channel', label: 'Enter the channel of the network?' },
    { key: 'path', label: 'Enter the path of the output file ?' },
    { key: 'dist', label: 'Enter the number of the packets [1-10000] ( 0 for unlimited number)' },
  ],
  6: [{ key: 'path', label: 'Enter the path of the handshake file ?' }],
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
  11: [{ key: 'interface', label: 'Enter the interface to start ?(Default(Wlan0mon/Wlan1mon)' }],
}

export const WIFI_DEPENDENT = [1, 2, 3, 4, 10, 11]

export function buildCommand(id, fields) {
  const c = (k) => (fields[k] || '').trim()
  switch (id) {
    case 1: return `airmon-ng start ${c('interface')} && airmon-ng check kill`
    case 2: return `airmon-ng stop ${c('interface')} && service network-manager restart`
    case 3: return `airodump-ng ${c('interface')} -M`
    case 4: return `airodump-ng ${c('interface')} --bssid ${c('bssid')} -c ${c('channel')} -w ${c('path')} | aireplay-ng -0 ${c('dist')} -a ${c('bssid')} ${c('interface')}`
    case 6: return `aircrack-ng ${c('path')} -w /usr/share/wordlists/rockyou.txt`
    case 7: return `aircrack-ng ${c('path')} -w ${c('wordlist')}`
    case 8: return `crunch ${c('mini')} ${c('max')} "${fields.charset}" | aircrack-ng ${c('path')} -e ${c('essid')} -w-`
    case 9: return `crunch ${c('mini')} ${c('max')} "${c('password')}" -o ${c('path')}`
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

// Packages each option needs inside the Alpine VM (apk names, best effort).
export const APK_PACKAGES = {
  1: ['aircrack-ng'],
  2: ['aircrack-ng'],
  3: ['aircrack-ng'],
  4: ['aircrack-ng'],
  6: ['aircrack-ng'],
  7: ['aircrack-ng'],
  8: ['crunch', 'aircrack-ng'],
  9: ['crunch'],
  11: ['aircrack-ng'],
}

export const APK_ATTACK_PACKAGES = {
  1: ['reaver'],
  2: ['bully'],
  3: ['wifite'],
  4: ['reaver', 'pixiewps'],
}

// Tool installer (option 5): Debian name -> apk name where it differs.
export const APK_TOOL_NAMES = {
  1: 'aircrack-ng', 8: 'bully', 17: 'killerbee', 18: 'kismet', 19: 'mdk4',
  21: 'mfoc', 24: 'pixiewps', 25: 'reaver', 31: 'wifite',
}

export const GIT_TOOLS = {
  15: 'git clone git://git.kali.org/packages/gr-scan.git',
  90: 'git clone https://github.com/v1s1t0r1sh3r3/airgeddon.git',
  91: 'git clone https://github.com/derv82/wifite2.git',
}
