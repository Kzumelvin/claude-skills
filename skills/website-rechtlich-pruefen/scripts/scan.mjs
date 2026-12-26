#!/usr/bin/env node
// Bestandsaufnahme für die rechtliche Prüfung. Liest nur, ändert nichts.
// Aufruf: node scan.mjs <projektordner>
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const wurzel = path.resolve(process.argv[2] ?? '.')
if (!fs.existsSync(wurzel)) {
  console.error(`Ordner nicht gefunden: ${wurzel}`)
  process.exit(2)
}

const AUSLASSEN = new Set(['node_modules', '.git', '.next', '.nuxt', '.output', '.svelte-kit', '.astro', '.turbo', '.vercel', '.cache', '.claude', 'coverage', 'vendor', '__pycache__', '.venv'])
// Build-Ordner nur auslassen, wenn es daneben Quellcode mit package.json gibt.
const BUILD = new Set(['dist', 'build', 'out'])
const TEXT = /\.(html?|[cm]?[jt]sx?|vue|svelte|astro|php|twig|liquid|erb|css|s[ac]ss|less|mdx?|json|ya?ml|toml|sql|prisma|py|rb)$/i
const BILD = /\.(jpe?g|png|webp|avif|gif|svg|ico|tiff?|heic|mp4|webm|mov|mp3)$/i
const SPERRDATEI = /(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|composer\.lock|\.min\.(js|css)|\.map)$/i

const texte = []
const bilder = []
const envDateien = []
;(function lauf(ordner) {
  const eintraege = fs.readdirSync(ordner, { withFileTypes: true })
  const quellordner = eintraege.some((e) => e.name === 'package.json')
  for (const e of eintraege) {
    const voll = path.join(ordner, e.name)
    if (e.isDirectory()) {
      if (AUSLASSEN.has(e.name) || (quellordner && BUILD.has(e.name))) continue
      lauf(voll)
    } else if (e.isFile()) {
      if (/^\.env/.test(e.name)) envDateien.push(voll)
      else if (BILD.test(e.name)) bilder.push(voll)
      else if (TEXT.test(e.name) && !SPERRDATEI.test(e.name) && fs.statSync(voll).size < 1_500_000) {
        texte.push({ datei: path.relative(wurzel, voll), inhalt: fs.readFileSync(voll, 'utf8') })
      }
    }
  }
})(wurzel)

const zeile = (inhalt, index) => inhalt.slice(0, index).split('\n').length
const kurz = (s, n = 110) => s.replace(/\s+/g, ' ').trim().slice(0, n)
const titel = (t) => console.log(`\n## ${t}\n`)
function liste(eintraege, leer = 'Nichts gefunden.', max = 60) {
  if (!eintraege.length) return console.log(leer)
  for (const e of eintraege.slice(0, max)) console.log(`- ${e}`)
  if (eintraege.length > max) console.log(`- … und ${eintraege.length - max} weitere`)
}
const istDoku = (d) => /\.mdx?$/i.test(d) && !/(content|posts|blog|pages|app)\//.test(d)

function suche(regex, { nur, max = 8 } = {}) {
  const treffer = []
  for (const { datei, inhalt } of texte) {
    if (istDoku(datei) || (nur && !nur.test(datei))) continue
    let n = 0
    let letzte = 0
    for (const m of inhalt.matchAll(regex)) {
      const nr = zeile(inhalt, m.index)
      if (nr === letzte) continue
      letzte = nr
      if (n++ >= max) break
      const start = inhalt.lastIndexOf('\n', m.index) + 1
      const ende = inhalt.indexOf('\n', m.index)
      treffer.push(`${datei}:${zeile(inhalt, m.index)}  \`${kurz(inhalt.slice(Math.max(start, m.index - 40), ende < 0 ? undefined : ende)).replaceAll('`', "'")}\``)
    }
  }
  return treffer
}

// Öffnendes Tag bis zum schließenden ">", geschweifte Klammern und Anführungszeichen beachten.
function tagAb(inhalt, start) {
  let tiefe = 0
  let quote = null
  for (let i = start; i < Math.min(inhalt.length, start + 4000); i++) {
    const c = inhalt[i]
    if (quote) {
      if (c === quote) quote = null
    } else if ((c === '"' || c === "'" || c === '`') && (tiefe > 0 || inhalt[i - 1] === '=')) quote = c
    else if (c === '{') tiefe++
    else if (c === '}') tiefe--
    else if (c === '>' && tiefe <= 0) return inhalt.slice(start, i + 1)
  }
  return inhalt.slice(start, start + 300)
}
function tags(regex, bedingung) {
  const treffer = []
  for (const { datei, inhalt } of texte) {
    if (!/\.(html?|[jt]sx|vue|svelte|astro|php|twig|liquid|erb|mdx)$/i.test(datei)) continue
    for (const m of inhalt.matchAll(regex)) {
      const tag = tagAb(inhalt, m.index)
      if (bedingung(tag)) treffer.push(`${datei}:${zeile(inhalt, m.index)}  \`${kurz(tag).replaceAll('`', "'")}\``)
    }
  }
  return treffer
}

console.log(`# Bestandsaufnahme: ${path.basename(wurzel)}`)
console.log(`\n${texte.length} Textdateien, ${bilder.length} Medien. Textsuche, Treffer im Code prüfen.`)

// --- Stack
titel('Stack')
const pakete = new Map()
for (const { datei, inhalt } of texte.filter((t) => path.basename(t.datei) === 'package.json')) {
  try {
    const p = JSON.parse(inhalt)
    for (const [n, v] of Object.entries({ ...p.dependencies, ...p.devDependencies })) pakete.set(n, v)
    console.log(`- ${datei}: Skripte ${Object.keys(p.scripts ?? {}).join(', ') || 'keine'}`)
  } catch { console.log(`- ${datei}: nicht lesbar`) }
}
const RAHMEN = ['next', 'nuxt', 'astro', '@sveltejs/kit', 'gatsby', '@remix-run/react', 'vite', 'react', 'vue', 'tailwindcss', 'payload', 'sanity']
console.log(`- Rahmen: ${RAHMEN.filter((r) => pakete.has(r)).map((r) => `${r}@${pakete.get(r)}`).join(', ') || 'keiner erkannt, vermutlich statisch oder PHP'}`)
const schluessel = new Set()
for (const f of envDateien) for (const m of fs.readFileSync(f, 'utf8').matchAll(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]+)\s*=/gm)) schluessel.add(m[1])
if (schluessel.size) console.log(`- Umgebungsvariablen (nur Namen): ${[...schluessel].join(', ')}`)
const hosting = ['vercel.json', 'netlify.toml', 'Dockerfile', 'wrangler.toml', 'wrangler.jsonc', 'firebase.json', 'fly.toml', 'compose.yaml', 'docker-compose.yml', '.htaccess'].filter((f) => fs.existsSync(path.join(wurzel, f)))
console.log(`- Hinweise auf Hosting: ${hosting.join(', ') || 'keine'}`)

// --- Dienste
const DIENSTE = [
  ['Google Tag Manager', 'Einwilligung', /googletagmanager\.com\/gtm|GTM-[A-Z0-9]{5,}|GoogleTagManager/g],
  ['Google Analytics', 'Einwilligung', /googletagmanager\.com\/gtag|google-analytics\.com|\bgtag\(|GoogleAnalytics\b|\bG-[A-Z0-9]{8,}\b/g],
  ['Google Ads / DoubleClick', 'Einwilligung', /googleadservices|doubleclick\.net|adsbygoogle|\bAW-\d{6,}/g],
  ['Meta Pixel', 'Einwilligung', /connect\.facebook\.net|\bfbq\(/g],
  ['TikTok, LinkedIn, Pinterest, X Pixel', 'Einwilligung', /analytics\.tiktok\.com|snap\.licdn\.com|pintrk\(|static\.ads-twitter\.com/g],
  ['Hotjar / Clarity', 'Einwilligung', /static\.hotjar\.com|clarity\.ms/g],
  ['PostHog, Mixpanel, Amplitude, Segment', 'Einwilligung', /posthog|mixpanel|amplitude\.(com|init)|cdn\.segment\.com/gi],
  ['Vercel Analytics / Speed Insights', 'prüfen', /@vercel\/(analytics|speed-insights)/g],
  ['Plausible, Umami, Matomo, Fathom', 'prüfen, oft cookielos', /plausible\.io|\bumami\b|matomo|usefathom/gi],
  ['Cloudflare Insights', 'prüfen', /static\.cloudflareinsights\.com/g],
  ['Sentry', 'prüfen', /@sentry\/|sentry\.io/g],
  ['YouTube / Vimeo', 'Einwilligung', /youtube(-nocookie)?\.com\/(embed|iframe_api)|player\.vimeo\.com|react-youtube|lite-youtube|YouTubeEmbed/g],
  ['Google Maps', 'Einwilligung', /google\.[a-z.]+\/maps\/embed|maps\.googleapis\.com|maps\.google\.[a-z.]+\/maps\?|@react-google-maps|@vis\.gl\/react-google-maps/g],
  ['OpenStreetMap, Mapbox, Leaflet', 'fremde Kacheln: Einwilligung', /tile\.openstreetmap|openstreetmap\.org\/export|api\.mapbox\.com|\bmapbox-gl\b|from ['"]leaflet['"]/g],
  ['reCAPTCHA / hCaptcha / Turnstile', 'Einwilligung oder prüfen', /recaptcha|hcaptcha|challenges\.cloudflare\.com/gi],
  ['Social Embeds', 'Einwilligung', /instagram\.com\/embed|platform\.twitter\.com|facebook\.com\/plugins|elfsight|open\.spotify\.com\/embed/g],
  ['Calendly / Cal.com', 'Einwilligung', /assets\.calendly\.com|calendly\.com\/[\w-]+|app\.cal\.com|@calcom\/embed/g],
  ['Chat (Intercom, Crisp, Tawk, Zendesk)', 'Einwilligung', /widget\.intercom\.io|client\.crisp\.chat|embed\.tawk\.to|static\.zdassets\.com/g],
  ['Newsletter (Mailchimp, Brevo, Klaviyo)', 'Datenschutz, Double-Opt-in', /list-manage\.com|mailchimp|brevo|sendinblue|klaviyo|cleverreach/gi],
  ['Mailversand', 'Datenschutz', /\bnodemailer\b|from ['"]resend['"]|api\.resend\.com|@sendgrid|postmark|mailgun|formspree\.io|web3forms|emailjs/gi],
  ['Stripe', 'Bezahlvorgang', /js\.stripe\.com|@stripe\/|from ['"]stripe['"]|buy\.stripe\.com/g],
  ['PayPal, Klarna, Mollie, Paddle, Lemon Squeezy', 'Bezahlvorgang', /paypal\.com\/sdk|@paypal\/|klarna|mollie|paddle\.(com|js)|lemonsqueezy/gi],
  ['Shopify / Snipcart / WooCommerce', 'Shop', /myshopify\.com|cdn\.snipcart\.com|woocommerce/gi],
  ['Supabase, Firebase, Neon', 'Datenschutz', /@supabase\/|supabase\.co\b|firebaseapp\.com|from ['"]firebase|neon\.tech/g],
  ['Anmeldung', 'Datenschutz, notwendiges Cookie', /next-auth|@auth\/|@clerk\/|better-auth|accounts\.google\.com\/gsi/g],
  ['KI-Schnittstellen', 'Datenschutz', /@anthropic-ai|from ['"]openai['"]|api\.openai\.com|@google\/genai|api\.mistral\.ai/g],
  ['Gravatar, Zufallsbilder', 'fremder Server', /gravatar\.com|pravatar\.cc|randomuser\.me|picsum\.photos|placehold\.co|via\.placeholder/g],
]
titel('Dienste')
let dienstZahl = 0
for (const [name, art, re] of DIENSTE) {
  const t = suche(re, { max: 3 })
  if (!t.length) continue
  dienstZahl++
  console.log(`- **${name}** (${art})`)
  for (const x of t.slice(0, 5)) console.log(`  - ${x}`)
  if (t.length > 5) console.log(`  - … ${t.length - 5} weitere`)
}
if (!dienstZahl) console.log('Keine bekannten Dienste gefunden.')

titel('Fremde Hosts im Code')
console.log('„geladen“ = steht in src, url(), @import, <link>, fetch o. Ä. Reine Links sind unkritisch.\n')
const hosts = new Map()
for (const { datei, inhalt } of texte) {
  if (istDoku(datei) || /(^|\/)(package|tsconfig|components|composer)\.json$/.test(datei)) continue
  for (const m of inhalt.matchAll(/(?:https?:)?\/\/((?:[a-z0-9-]+\.)+[a-z]{2,})(?=[/:"'`)\s?#]|$)/gi)) {
    const host = m[1].toLowerCase()
    if (/(^|\.)(w3\.org|schema\.org|example\.(com|org)|ogp\.me|localhost)$/.test(host)) continue
    if (!m[0].startsWith('http') && !/["'(]$/.test(inhalt.slice(Math.max(0, m.index - 1), m.index))) continue
    const davor = inhalt.slice(Math.max(0, m.index - 160), m.index)
    const geladen = /(\bsrc(set)?\s*=\s*[{"'`\s]*|url\(\s*["']?|@import\s+(url\()?["']?|fetch\(\s*["'`]|\bimport\s*\(?["']|from\s+["']|<link\b[^>]*|data-src\s*=\s*["'])$/i.test(davor)
    const h = hosts.get(host) ?? { geladen: 0, orte: [] }
    if (geladen) h.geladen++
    const ort = `${datei}:${zeile(inhalt, m.index)}`
    if (geladen) h.orte.unshift(ort)
    else h.orte.push(ort)
    hosts.set(host, h)
  }
}
liste([...hosts].sort((a, b) => b[1].geladen - a[1].geladen).map(([h, v]) => `${v.geladen ? '**geladen**' : 'erwähnt'} ${h}  (${[...new Set(v.orte)].slice(0, 3).join(', ')})`), undefined, 80)

titel('Schriften')
liste([
  ...suche(/fonts\.(googleapis|gstatic)\.com|fonts\.bunny\.net|use\.typekit\.net|kit\.fontawesome\.com/g).map((x) => `**extern** ${x}`),
  ...suche(/next\/font\/google/g).map((x) => `in Ordnung (Next liefert selbst aus) ${x}`),
  ...suche(/next\/font\/local|@fontsource|@font-face/g).map((x) => `lokal ${x}`),
])

titel('Speicher auf dem Endgerät')
liste(suche(/document\.cookie\s*=|localStorage\.setItem\([^)]*|sessionStorage\.setItem\([^)]*|(?<![\w.])setcookie\([^)]*|cookies\(\)\)?\.set\([^)]*|cookies\.set\([^)]*|Cookies\.set\([^)]*|indexedDB\.open|\bpersist\(|from ['"]next-themes['"]/g))

titel('Banner und Einwilligung')
liste(suche(/cookie-?(banner|consent|hinweis)|consent|einwilligung|usercentrics|cookiebot|borlabs|klaro|orejime/gi, { max: 2 }), 'Kein Banner erkannt.', 20)

titel('Rechtsseiten')
for (const [name, re] of [['Impressum', /impressum|imprint/i], ['Datenschutz', /datenschutz|privacy/i], ['AGB', /(^|[/_-])(agb|terms)/i], ['Widerruf', /widerruf|withdrawal/i], ['Kündigung', /kuendig|kündig|cancel/i], ['Barrierefreiheit', /barrierefrei|accessibility/i]]) {
  const d = texte.filter((t) => re.test(t.datei)).map((t) => t.datei)
  console.log(`- ${name}: ${d.slice(0, 5).join(', ') || '**fehlt** (keine eigene Datei)'}`)
}
console.log('\nVeraltete oder zu prüfende Angaben:')
liste(suche(/§\s*\d+\s*(Abs\.\s*\d+\s*)?TMG|TTDSG|RStV|ec\.europa\.eu\/(consumers\/)?odr|Online-Streitbeilegung|BITTE ERGÄNZEN|Muster(stra(ß|ss)e|mann|firma|stadt)|Privacy Shield/g))

titel('Formulare')
liste(tags(/<form\b(?!\.)/gi, () => true))

titel('Barrierefreiheit (nur grob, Rest per Browser)')
console.log('Bilder ohne alt:')
liste(tags(/<(img|Image)\b/g, (t) => !/\balt\b|\{\.\.\./.test(t)))
console.log('\nBilder mit verdächtigem alt:')
liste(tags(/<(img|Image)\b/g, (t) => /\balt=["'](image|bild|foto|photo|img|picture|logo|[^"']*\.(jpe?g|png|webp|svg))["']/i.test(t)))
console.log('\nKlickbar ohne Tastatur:')
liste(tags(/<(div|span|li|td|tr|p|section)\b/g, (t) => /\bon(C|c)lick\b|@click|on:click/.test(t) && !(/\brole=/.test(t) && /tabindex/i.test(t))))
console.log('\niframes ohne title:')
liste(tags(/<iframe\b/gi, (t) => !/\btitle\b/.test(t)))
console.log('\nFokusrahmen entfernt:')
liste(suche(/outline\s*:\s*(none|0)\b|\boutline-none\b(?![^"'`]*focus(-visible)?:(ring|outline|border))/g, { max: 4 }), undefined, 20)
console.log('\nZoom gesperrt oder positive tabindex:')
liste(suche(/user-scalable\s*[=:]\s*["']?(no|false)|maximum-?[sS]cale\s*[=:]\s*["']?1\b|tab[iI]ndex=["'{]+[1-9]/g))
const htmlOhneLang = tags(/<html\b/gi, (t) => !/\blang=/.test(t))
if (htmlOhneLang.length) { console.log('\n<html> ohne lang:'); liste(htmlOhneLang) }

titel('Bewertungen und Testdaten')
liste(suche(/testimonial|aggregateRating|ratingValue|reviewCount|kundenstimme|rezension|bewertung(en)?\b|["'\s<](reviews?)\b|sterne\b|★|zufriedene\s+kund|trustpilot|provenexpert|faker|lorem ipsum/gi, { max: 4 }), undefined, 50)

titel('Shop, Buchung, Abo')
liste(suche(/checkout|warenkorb|\bcart\b|in den Korb|jetzt (kaufen|bestellen|buchen)|zahlungspflichtig|kostenpflichtig|subscription|\babo(nnement|s)?\b|mitgliedschaft|pro Monat|\/\s?Monat|monatlich|priceCurrency|["']price["']/gi, { max: 3 }), 'Keine Hinweise auf Kauf oder Abo.', 50)

titel('Platzhalter, Testwerte und Herkunftshinweise')
const reste = []
for (const { datei, inhalt } of texte) {
  // Hier auch README und andere Notizen lesen, dort steht oft die Wahrheit über Bilder und Testdaten.
  inhalt.split('\n').forEach((z, i) => {
    if (/testdaten|platzhalter|dummy|vor (dem )?livegang|G-TEST|GTM-X|[\w-]\.example\b|lizenz|licen[sc]e|bildnachweis|foto(s|graf)?\s*:|stockfoto|alten? webdesigner/i.test(z) && !/"license"/.test(z)) reste.push(`${datei}:${i + 1}  \`${kurz(z, 150).replaceAll('`', "'")}\``)
  })
}
liste(reste, undefined, 40)

// --- Bilder
titel('Bilder und Medien')
const hinzu = new Map()
try {
  const log = execFileSync('git', ['-C', wurzel, '-c', 'core.quotePath=false', 'log', '--diff-filter=A', '--name-only', '--relative', '--format=@@%ad|%an|%s', '--date=short'], { encoding: 'utf8', maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] })
  let kopf = ''
  for (const l of log.split('\n')) {
    if (l.startsWith('@@')) kopf = l.slice(2)
    else if (l) hinzu.set(l, kopf)
  }
} catch { console.log('Keine Git-Historie.\n') }
const STOCK = [
  [/shutterstock/i, 'Shutterstock'], [/istock/i, 'iStock'], [/adobe\s?stock/i, 'Adobe Stock'], [/getty/i, 'Getty'], [/depositphotos/i, 'Depositphotos'],
  [/dreamstime/i, 'Dreamstime'], [/123rf/i, '123RF'], [/alamy/i, 'Alamy'], [/freepik/i, 'Freepik'], [/unsplash/i, 'Unsplash'], [/pexels/i, 'Pexels'], [/pixabay/i, 'Pixabay'],
  [/midjourney|dall-?e|stable.?diffusion|firefly|openai|chatgpt|gemini_generated|trainedAlgorithmicMedia/i, 'KI-Bild'],
]
function metadaten(datei) {
  const groesse = fs.statSync(datei).size
  const fd = fs.openSync(datei, 'r')
  const laenge = Math.min(groesse, 1_000_000)
  const puffer = Buffer.alloc(laenge)
  fs.readSync(fd, puffer, 0, laenge, 0)
  fs.closeSync(fd)
  const roh = puffer.toString('utf8')
  const funde = []
  for (const [feld, re] of [
    ['Rechte', /<dc:rights>[\s\S]{0,200}?<rdf:li[^>]*>([^<]+)/], ['Urheber', /<dc:creator>[\s\S]{0,200}?<rdf:li[^>]*>([^<]+)/],
    ['Credit', /photoshop:Credit(?:="|>)([^"<]+)/], ['Quelle', /photoshop:Source(?:="|>)([^"<]+)/], ['Lizenz', /(?:WebStatement|LicensorURL)(?:="|>)([^"<]+)/],
    ['Copyright', /((?:©|\(c\)|Copyright)\s?[\w .,&-]{4,60})/i],
  ]) {
    const m = roh.match(re)
    if (m) funde.push(`${feld}: ${kurz(m[1], 60)}`)
  }
  // Kurze Zufallstreffer in Binärdaten vermeiden: Anbieter nur im Namen oder in XMP/SVG-Text suchen.
  const xmp = (roh.match(/<x:xmpmeta[\s\S]*?<\/x:xmpmeta>/)?.[0] ?? '') + (/\.svg$/i.test(datei) ? roh : '')
  for (const [re, name] of STOCK) if (re.test(path.basename(datei)) || re.test(xmp)) funde.push(`**${name}**`)
  return { groesse, funde }
}
const alles = texte.map((t) => t.inhalt).join('\n')
console.log('| Datei | KB | verwendet | Hinweise | hinzugefügt |\n|---|---|---|---|---|')
for (const b of bilder.sort()) {
  const rel = path.relative(wurzel, b)
  const { groesse, funde } = metadaten(b)
  const name = path.basename(b)
  const benutzt = alles.includes(name) || alles.includes(encodeURI(name)) ? 'ja' : 'kein Treffer'
  console.log(`| ${rel} | ${Math.round(groesse / 1024)} | ${benutzt} | ${funde.join('; ').replaceAll('|', '/') || '–'} | ${(hinzu.get(rel) ?? '–').replaceAll('|', ', ')} |`)
}
if (!bilder.length) console.log('| keine | | | | |')
