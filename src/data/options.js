export const OPTIONS = [
  { id: 1, label: 'Start monitor mode' },
  { id: 2, label: 'Stop monitor mode' },
  { id: 3, label: 'Scan Networks' },
  { id: 4, label: 'Getting Handshake(monitor mode needed)' },
  { id: 5, label: 'Install Wireless tools' },
  { id: 6, label: 'Crack Handshake with rockyou.txt (Handshake needed)' },
  { id: 7, label: 'Crack Handshake with wordlist    (Handshake needed)' },
  { id: 8, label: 'Crack Handshake without wordlist (Handshake,essid needed)' },
  { id: 9, label: 'Create wordlist' },
  { id: 10, label: 'WPS Networks attacks (Bssid,monitor mode needed)' },
  { id: 11, label: 'Scan for WPS Networks' },
  { id: 0, label: 'About Me' },
]

export const CHARSET_OPTIONS = [
  { id: 1, label: 'Lowercase chars', chars: 'abcdefghijklmnopqrstuvwxyz' },
  { id: 2, label: 'Uppercase chars', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { id: 3, label: 'Numeric chars', chars: '0123456789' },
  { id: 4, label: 'Symbol chars', chars: '!#$%/=?{}[]-*:;' },
  { id: 5, label: 'Lowercase + uppercase chars', chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { id: 6, label: 'Lowercase + numeric chars', chars: 'abcdefghijklmnopqrstuvwxyz0123456789' },
  { id: 7, label: 'Uppercase + numeric chars', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' },
  { id: 8, label: 'Symbol + numeric chars', chars: '!#$%/=?{}[]-*:;0123456789' },
  { id: 9, label: 'Lowercase + uppercase + numeric chars', chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' },
  { id: 10, label: 'Lowercase + uppercase + symbol chars', chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%/=?{}[]-*:;' },
  { id: 11, label: 'Lowercase + uppercase + numeric + symbol chars', chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%/=?{}[]-*:;' },
  { id: 12, label: 'Your Own Words and numbers', chars: '' },
]

export const TOOL_OPTIONS = [
  { id: 1, name: 'Aircrack-ng', pkg: 'aircrack-ng' },
  { id: 2, name: 'Asleap', pkg: 'asleep' },
  { id: 3, name: 'Bluelog', pkg: 'bluelog' },
  { id: 4, name: 'BlueMaho', pkg: 'bluemaho' },
  { id: 5, name: 'Bluepot', pkg: 'bluepot' },
  { id: 6, name: 'BlueRanger', pkg: 'blueranger' },
  { id: 7, name: 'Bluesnarfer', pkg: 'bluesnarfer' },
  { id: 8, name: 'Bully', pkg: 'bully' },
  { id: 9, name: 'coWPAtty', pkg: 'cowpatty' },
  { id: 10, name: 'crackle', pkg: 'crackle' },
  { id: 11, name: 'eapmd5pass', pkg: 'eapmd5pass' },
  { id: 12, name: 'Fern Wifi Cracker', pkg: 'fern-wifi-cracker' },
  { id: 13, name: 'Ghost Phisher', pkg: 'ghost-phisher' },
  { id: 14, name: 'GISKismet', pkg: 'giskismet' },
  { id: 15, name: 'gr-scan', pkg: 'gr-scan (git clone)' },
  { id: 16, name: 'kalibrate-rtl', pkg: 'kalibrate-rtl' },
  { id: 17, name: 'KillerBee', pkg: 'killerbee-ng' },
  { id: 18, name: 'Kismet', pkg: 'kismet' },
  { id: 19, name: 'mdk3', pkg: 'mdk3' },
  { id: 20, name: 'mfcuk', pkg: 'mfcuk' },
  { id: 21, name: 'mfoc', pkg: 'mfoc' },
  { id: 22, name: 'mfterm', pkg: 'mfterm' },
  { id: 23, name: 'Multimon-NG', pkg: 'multimon-ng' },
  { id: 24, name: 'PixieWPS', pkg: 'pixiewps' },
  { id: 25, name: 'Reaver', pkg: 'reaver' },
  { id: 26, name: 'redfang', pkg: 'redfang' },
  { id: 27, name: 'RTLSDR Scanner', pkg: 'rtlsdr-scanner' },
  { id: 28, name: 'Spooftooph', pkg: 'spooftooph' },
  { id: 29, name: 'Wifi Honey', pkg: 'wifi-honey' },
  { id: 30, name: 'Wifitap', pkg: 'wifitap' },
  { id: 31, name: 'wifite', pkg: 'wifite' },
  { id: 32, name: 'Back to main menu', pkg: '' },
  { id: 90, name: 'airgeddon', pkg: 'airgeddon (git clone)' },
  { id: 91, name: 'wifite v2', pkg: 'wifite2 (git clone)' },
  { id: 0, name: 'install all wireless tools', pkg: 'aircrack-ng asleap bluelog blueranger bluesnarfer bully cowpatty crackle eapmd5pass fern-wifi-cracker ghost-phisher giskismet gqrx kalibrate-rtl killerbee kismet mdk3 mfcuk mfoc mfterm multimon-ng pixiewps reaver redfang spooftooph wifi-honey wifitap wifite' },
]

export const ATTACK_OPTIONS = [
  { id: 1, label: 'Reaver' },
  { id: 2, label: 'Bully' },
  { id: 3, label: 'wifite (Recommeneded)' },
  { id: 4, label: 'PixieWps' },
  { id: 0, label: 'Back to Main Menu' },
]

export const BANNER = `
---------------------------------------------------------------------------------------
██╗    ██╗██╗███████╗██╗       ██████╗██████╗  █████╗  ██████╗██╗  ██╗███████╗██████╗ 
██║    ██║██║██╔════╝██║      ██╔════╝██╔══██╗██╔══██╗██╔════╝██║ ██╔╝██╔════╝██╔══██╗
██║ █╗ ██║██║█████╗  ██║█████╗██║     ██████╔╝███████║██║     █████╔╝ █████╗  ██████╔╝
██║███╗██║██║██╔══╝  ██║╚════╝██║     ██╔══██╗██╔══██║██║     ██╔═██╗ ██╔══╝  ██╔══██╗
╚███╔███╔╝██║██║     ██║      ╚██████╗██║  ██║██║  ██║╚██████╗██║  ██╗███████╗██║  ██║
 ╚══╝╚══╝ ╚═╝╚═╝     ╚═╝       ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝
                                                        Coded By BlackHatHacker-Ankit
---------------------------------------------------------------------------------------
(1)Start monitor mode       
(2)Stop monitor mode                        
(3)Scan Networks                            
(4)Getting Handshake(monitor mode needed)   
(5)Install Wireless tools                   
(6)Crack Handshake with rockyou.txt (Handshake needed)
(7)Crack Handshake with wordlist    (Handshake needed)
(8)Crack Handshake without wordlist (Handshake,essid needed)
(9)Create wordlist                                     
(10)WPS Networks attacks (Bssid,monitor mode needed)
(11)Scan for WPS Networks

(0)About Me
(00)Exit
-----------------------------------------------------------------------
`

export const ABOUT_TEXT = `Hi.
My Name is 4nk17, A Ethical Hacker,Bug Bounty Hunter,Currently Working as Cyber Security Researcher.
you can find on Instagram

https://www.instagram.com/ankit_kanojiiya/

Contack me +919768367597

Feel Free To Contact,`
