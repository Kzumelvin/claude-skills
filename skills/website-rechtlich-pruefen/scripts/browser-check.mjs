#!/usr/bin/env node
// Prüft im echten Browser, was vor und nach der Cookie-Auswahl geladen wird,
// dazu axe (WCAG 2.1 AA), Tastaturfokus und Darstellung bei 320 px.
//
// node browser-check.mjs http://localhost:3000 --werkzeuge <ordner mit playwright und axe-core>
//   --seiten /,/impressum      Pfade, Standard: /
//   --ablehnen "Text"          Beschriftung, falls sie nicht erkannt wird
//   --akzeptieren "Text"
//   --echt                     Fremde Anfragen durchlassen (zeigt echte Cookies, zählt aber als Besuch)
import { createRequire } from 'node:module'
import path from 'node:path'

const args = process.argv.slice(2)
const wert = (n) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : undefined)
if (!args[0] || args[0].startsWith('--')) {
  console.error('Aufruf: node browser-check.mjs <url> [--werkzeuge ordner] [--seiten /,/impressum]')
  process.exit(2)
}
const basis = new URL(args[0])
const seiten = (wert('seiten') ?? '/').split(',').map((s) => new URL(s.trim(), basis).href)
const echt = args.includes('--echt')

let chromium, axePfad
try {
  const laden = createRequire(path.join(path.resolve(wert('werkzeuge') ?? '.'), 'x.js'))
  ;({ chromium } = laden('playwright'))
  axePfad = laden.resolve('axe-core/axe.min.js')
} catch {
  console.error('playwright oder axe-core fehlt. Installieren: npm i --prefix <ordner> playwright axe-core, dann --werkzeuge <ordner>')
  process.exit(2)
}

const text = (eigener, standard) => (eigener ? new RegExp(eigener.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : standard)
const ABLEHNEN = text(wert('ablehnen'), /ablehnen|nur (notwendige|erforderliche|essenzielle)|reject|decline/i)
const AKZEPTIEREN = text(wert('akzeptieren'), /(alle[sn]?|cookies) (akzeptieren|annehmen|erlauben|zulassen)|allen? zustimmen|^\s*(akzeptieren|zustimmen)\s*$|accept all/i)

const browser = await chromium.launch()
let fehler = 0
const melde = (ok, t) => {
  if (!ok) fehler++
  console.log(`${ok ? '✓' : '✗'} ${t}`)
}

async function neu(optionen = {}) {
  const ctx = await browser.newContext({ locale: 'de-DE', viewport: { width: 1280, height: 800 }, ...optionen })
  const fremd = new Set()
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url())
    if (!/^https?:$/.test(u.protocol) || u.host === basis.host) return route.continue()
    fremd.add(u.host + u.pathname.slice(0, 50))
    return echt ? route.continue() : route.abort()
  })
  return { ctx, fremd, page: await ctx.newPage() }
}
async function oeffne(page, url) {
  const antwort = await page.goto(url, { waitUntil: 'load', timeout: 45000 })
  // Bis unten scrollen, damit auch verzögert geladene Inhalte auffallen.
  await page.evaluate(async () => {
    for (let y = 0; y < Math.min(document.body.scrollHeight, 15000); y += 600) {
      scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 40))
    }
    scrollTo(0, 0)
  })
  await page.waitForTimeout(700)
  return antwort
}
async function speicher({ ctx, page }) {
  const cookies = (await ctx.cookies()).map((c) => `Cookie ${c.name} (${c.domain}, ${c.expires > 0 ? Math.round((c.expires - Date.now() / 1000) / 86400) + ' Tage' : 'Sitzung'})`)
  const lokal = await page.evaluate(() => {
    try { return [...Object.keys(localStorage).map((k) => `localStorage ${k}`), ...Object.keys(sessionStorage).map((k) => `sessionStorage ${k}`)] } catch { return [] }
  })
  return [...cookies, ...lokal]
}
const zeige = (name, l) => console.log(`  ${name}: ${l.length ? '\n    - ' + l.join('\n    - ') : 'nichts'}`)

async function klick(page, regex) {
  const k = page.getByRole('button', { name: regex }).or(page.getByRole('link', { name: regex }))
  for (let i = 0; i < (await k.count()); i++) {
    if (await k.nth(i).isVisible()) {
      const box = await k.nth(i).boundingBox()
      const name = (await k.nth(i).innerText()).trim()
      await k.nth(i).click()
      await page.waitForTimeout(800)
      return { name, box }
    }
  }
  return null
}

try {
  console.log(`# Browserprüfung ${basis.origin}\n\n## 1. Ohne Auswahl`)
  const a = await neu()
  for (const url of seiten) {
    const r = await oeffne(a.page, url)
    if (!r?.ok()) melde(false, `${url} antwortet mit ${r?.status()}`)
  }
  melde(a.fremd.size === 0, `Keine fremden Server ohne Einwilligung (${a.fremd.size} gefunden)`)
  zeige('Fremd', [...a.fremd])
  zeige('Speicher, jeder Eintrag muss notwendig sein', await speicher(a))

  console.log('\n## 2. Nach Ablehnen')
  await oeffne(a.page, seiten[0])
  a.fremd.clear()
  const nein = await klick(a.page, ABLEHNEN)
  if (!nein) console.log('– Kein sichtbarer Ablehnen-Knopf. In Ordnung nur, wenn es nichts Einwilligungspflichtiges gibt.')
  else {
    for (const url of seiten) await oeffne(a.page, url)
    melde(a.fremd.size === 0, `„${nein.name}“: Dienste bleiben aus (${a.fremd.size} fremde Anfragen)`)
    zeige('Fremd', [...a.fremd])
    zeige('Speicher', await speicher(a))
    const nochDa = await a.page.getByRole('button', { name: ABLEHNEN }).first().isVisible().catch(() => false)
    melde(!nochDa, 'Auswahl bleibt nach dem Neuladen gespeichert')
  }
  await a.ctx.close()

  console.log('\n## 3. Nach Akzeptieren')
  const b = await neu()
  await oeffne(b.page, seiten[0])
  const ja = await klick(b.page, AKZEPTIEREN)
  if (!ja) console.log('– Kein sichtbarer Akzeptieren-Knopf.')
  else {
    for (const url of seiten) await oeffne(b.page, url)
    zeige(`Fremd nach „${ja.name}“ (muss zu den Diensten in der Datenschutzerklärung passen)`, [...b.fremd])
    zeige('Speicher', await speicher(b))
    if (nein?.box && ja.box) {
      const v = (nein.box.width * nein.box.height) / (ja.box.width * ja.box.height)
      melde(v > 0.6, `Ablehnen ist ähnlich groß wie Akzeptieren (${Math.round(v * 100)} %). Farbe selbst ansehen.`)
    }
  }
  await b.ctx.close()

  console.log('\n## 4. Barrierefreiheit (axe, WCAG 2.1 AA)')
  // Einmal mit Banner, einmal nach Ablehnen, damit auch die Seite dahinter geprüft wird.
  for (const [modus, optionen] of [['hell', { colorScheme: 'light' }], ['dunkel', { colorScheme: 'dark' }], ['320 px', { viewport: { width: 320, height: 640 } }]]) {
    const c = await neu({ reducedMotion: 'reduce', ...optionen })
    for (const [i, url] of seiten.entries()) {
      await oeffne(c.page, url)
      for (const stand of i === 0 && nein ? ['mit Banner', 'ohne Banner'] : ['']) {
        if (stand === 'ohne Banner') await klick(c.page, ABLEHNEN)
        await c.page.addScriptTag({ path: axePfad }).catch(async () => c.page.evaluate((await import('node:fs')).readFileSync(axePfad, 'utf8')))
        const { violations } = await c.page.evaluate(() => globalThis.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }))
        melde(violations.length === 0, `${new URL(url).pathname} ${modus} ${stand}: ${violations.length} Regelverstöße`)
        for (const v of violations) {
          console.log(`    - ${v.id} (${v.impact}), ${v.nodes.length}x: ${v.help}`)
          for (const n of v.nodes.slice(0, 4)) {
            const d = n.any?.[0]?.data
            console.log(`      ${n.target.join(' ')}${d?.contrastRatio ? `  ${d.fgColor} auf ${d.bgColor} = ${d.contrastRatio}:1, nötig ${d.expectedContrastRatio}` : ''}`)
          }
        }
      }
      if (modus === '320 px') {
        const zuBreit = await c.page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        melde(zuBreit <= 1, `${new URL(url).pathname} bei 320 px ohne seitliches Scrollen${zuBreit > 1 ? ` (${zuBreit} px zu breit)` : ''}`)
      }
    }
    await c.ctx.close()
  }

  console.log('\n## 5. Tastatur')
  const d = await neu()
  for (const url of seiten) {
    await oeffne(d.page, url)
    const reihenfolge = []
    const ohneFokus = []
    const verdeckt = []
    for (let i = 0; i < 60; i++) {
      await d.page.keyboard.press('Tab')
      const e = await d.page.evaluate(async () => {
        const el = document.activeElement
        if (!el || el === document.body) return null
        // Übergänge abwarten, sonst wird der Zwischenstand gemessen.
        const warte = () => new Promise((r) => setTimeout(r, 120))
        const stil = () => {
          const s = getComputedStyle(el)
          return [s.outlineStyle === 'none' || s.outlineWidth === '0px' ? '' : s.outline, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, s.color].join('|')
        }
        const erstesMal = !el.__geprueft
        el.__geprueft = true
        await warte()
        const an = stil()
        el.blur()
        await warte()
        const aus = stil()
        el.focus({ preventScroll: true })
        // Liegt der Mittelpunkt des Elements unter etwas anderem, etwa einem festen Banner?
        const r = el.getBoundingClientRect()
        const oben = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
        const frei = el.tagName === 'IFRAME' || r.width < 2 || (oben && (el.contains(oben) || oben.contains(el) || [...(el.labels ?? [])].some((l) => l.contains(oben))))
        const name = (el.getAttribute('aria-label') || el.innerText || el.labels?.[0]?.innerText || el.getAttribute('name') || '').replace(/\s+/g, ' ').trim().slice(0, 40)
        return { erstesMal, sichtbar: an !== aus, frei: !!frei, name: `${el.tagName.toLowerCase()} „${name || 'OHNE NAMEN'}“` }
      })
      if (!e || !e.erstesMal) break
      reihenfolge.push(e.name)
      if (!e.sichtbar) ohneFokus.push(e.name)
      if (!e.frei) verdeckt.push(e.name)
    }
    melde(ohneFokus.length === 0, `${new URL(url).pathname}: ${reihenfolge.length} Elemente erreichbar, ${ohneFokus.length} ohne sichtbaren Fokus`)
    melde(verdeckt.length === 0, `${new URL(url).pathname}: ${verdeckt.length} fokussierte Elemente verdeckt`)
    if (verdeckt.length) zeige('Verdeckt', verdeckt)
    if (ohneFokus.length) zeige('Ohne sichtbaren Fokus', ohneFokus)
    zeige('Reihenfolge', reihenfolge)
  }
  await d.ctx.close()
} finally {
  await browser.close()
}
console.log(`\n${fehler ? `${fehler} Punkte nicht bestanden.` : 'Alle automatischen Prüfungen bestanden.'} Alternativtexte, Verständlichkeit und Bedienung von Menüs und Dialogen selbst prüfen.`)
process.exit(fehler ? 1 : 0)
