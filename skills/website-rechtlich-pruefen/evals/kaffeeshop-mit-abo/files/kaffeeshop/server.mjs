import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const hier = path.dirname(fileURLToPath(import.meta.url))
const TYPEN = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }

function ablegen(datei, eintrag) {
  fs.mkdirSync(path.join(hier, 'data'), { recursive: true })
  fs.appendFileSync(path.join(hier, 'data', datei), JSON.stringify({ zeit: new Date().toISOString(), ...eintrag }) + '\n')
}
export function sendeMail({ an, betreff, text }) {
  ablegen('mails.jsonl', { an, betreff, text })
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  if (req.method === 'POST' && url.pathname === '/bestellen') {
    let body = ''
    for await (const t of req) body += t
    const d = Object.fromEntries(new URLSearchParams(body))
    const nummer = 'K' + Date.now()
    ablegen('bestellungen.jsonl', { nummer, ...d })
    sendeMail({ an: d.email, betreff: `Bestellung ${nummer}`, text: `Danke für deine Bestellung: ${d.produkt}` })
    res.writeHead(303, { location: '/danke.html' })
    return res.end()
  }
  let p = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)
  if (!path.extname(p)) p += '.html'
  const datei = path.join(hier, 'public', path.normalize(p))
  if (!datei.startsWith(path.join(hier, 'public')) || !fs.existsSync(datei)) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
    return res.end('Nicht gefunden')
  }
  res.writeHead(200, { 'content-type': TYPEN[path.extname(datei)] ?? 'application/octet-stream' })
  fs.createReadStream(datei).pipe(res)
}).listen(process.env.PORT ?? 4100)
