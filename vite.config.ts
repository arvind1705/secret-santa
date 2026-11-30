import { networkInterfaces } from 'node:os'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cloudflare } from '@cloudflare/vite-plugin'
const addresses = Object.values(networkInterfaces())
  .flat()
  .filter((a) => a?.family === 'IPv4' && !a.internal)
const lan =
  addresses.find((a) => a?.address.startsWith('192.168.')) ??
  addresses.find((a) => a?.address.startsWith('10.')) ??
  addresses[0]
export default defineConfig({
  define: {
    'import.meta.env.VITE_HEIST_LAN': JSON.stringify(lan?.address ?? ''),
  },
  plugins: [react(), cloudflare()],
})
