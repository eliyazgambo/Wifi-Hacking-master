// v86 runtime files + Alpine ISO, all from CORS-enabled CDNs (loaded at runtime,
// never stored in the project — keeps the repo small and publishable).
const CDN = 'https://cdn.jsdelivr.net/npm/v86@0.5.553/build'
const BIOS = 'https://cdn.jsdelivr.net/gh/copy/v86@master/bios'

// Alpine Linux virt ISO (x86, ~49 MB) — GitHub-hosted copy with CORS + range support
export const V86_ISO_URL =
  'https://raw.githubusercontent.com/kusogame68/Pocket-linux/main/public/images/alpine.iso'
export const V86_BIOS_URL = `${BIOS}/seabios.bin`
export const V86_VGA_BIOS_URL = `${BIOS}/vgabios.bin`
export const V86_WASM_URL = `${CDN}/v86.wasm`

// v86's public WebSocket relay gives the VM a real network interface.
// If it is unreachable the VM still boots — package installs just report honestly.
export const V86_NETWORK_RELAY = 'wss://relay.widgetry.org/'
