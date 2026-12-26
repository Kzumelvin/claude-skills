/*
 * Cookie-Einwilligung ohne Abhängigkeiten. Einbinden mit <script src="/consent.js" defer></script>
 *
 * Gesperrte Skripte:  <script type="text/plain" data-consent="statistik" data-src="https://…"></script>
 *                     <script type="text/plain" data-consent="statistik">…</script>
 * Eingebettetes:      <iframe data-consent="medien" data-src="https://…" data-anbieter="YouTube" title="…"></iframe>
 * Footer:             <button type="button" data-consent-oeffnen>Cookie-Einstellungen</button>
 *
 * Nur Kategorien eintragen, in denen es wirklich Dienste gibt. Bei Änderungen VERSION erhöhen, dann wird neu gefragt.
 */
(() => {
  const VERSION = 1
  const SPEICHER = 'consent'
  const MAX_TAGE = 365
  const DATENSCHUTZ = '/datenschutz'
  const IMPRESSUM = '/impressum'

  const DIENSTE = {
    notwendig: {
      titel: 'Notwendig',
      text: 'Ohne diese Einträge funktioniert die Website nicht.',
      dienste: [{ name: 'Cookie-Auswahl', anbieter: 'Diese Website', zweck: 'Merkt sich deine Auswahl', speicher: 'localStorage „consent“, 12 Monate' }],
    },
    // statistik: {
    //   titel: 'Statistik', text: 'Zeigt uns, wie die Website genutzt wird.',
    //   dienste: [{ name: 'Google Analytics', anbieter: 'Google Ireland Limited', zweck: 'Reichweitenmessung', speicher: 'Cookies _ga, _ga_*, 2 Jahre' }],
    //   cookies: /^_ga|^_gid|^_gat/,
    // },
    // medien: { titel: 'Externe Medien', text: '…', dienste: [ … ] },
  }

  const optional = Object.keys(DIENSTE).filter((k) => k !== 'notwendig')
  const alle = (wert) => Object.fromEntries(optional.map((k) => [k, wert]))
  let imArbeitsspeicher = null

  function lesen() {
    let e = imArbeitsspeicher
    try { e = JSON.parse(localStorage.getItem(SPEICHER)) ?? e } catch { /* gesperrt oder kaputt: neu fragen */ }
    if (!e || e.version !== VERSION || Date.now() - Date.parse(e.datum) > MAX_TAGE * 864e5) return null
    return e.auswahl
  }

  function speichern(auswahl) {
    const vorher = lesen() ?? alle(false)
    const eintrag = { version: VERSION, datum: new Date().toISOString(), auswahl }
    imArbeitsspeicher = eintrag
    try { localStorage.setItem(SPEICHER, JSON.stringify(eintrag)) } catch { /* gilt dann bis zum Neuladen */ }
    bannerWeg()
    const widerrufen = optional.filter((k) => vorher[k] && !auswahl[k])
    if (widerrufen.length) {
      widerrufen.forEach(cookiesLoeschen)
      location.reload() // Laufende Skripte lassen sich nicht entladen.
      return
    }
    freigeben(auswahl)
  }

  function cookiesLoeschen(kategorie) {
    const muster = DIENSTE[kategorie].cookies
    if (!muster) return
    const teile = location.hostname.split('.')
    for (const c of document.cookie.split('; ')) {
      const name = c.split('=')[0]
      if (!muster.test(name)) continue
      document.cookie = `${name}=; Max-Age=0; path=/`
      for (let i = 0; i < teile.length - 1; i++) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${teile.slice(i).join('.')}`
    }
  }

  function freigeben(auswahl) {
    for (const el of document.querySelectorAll('[data-consent]')) {
      if (!auswahl[el.dataset.consent]) {
        if (el.tagName === 'IFRAME') platzhalter(el)
        continue
      }
      if (el.tagName === 'SCRIPT') {
        const s = document.createElement('script')
        for (const a of el.attributes) if (!['type', 'data-src', 'data-consent'].includes(a.name)) s.setAttribute(a.name, a.value)
        if (el.dataset.src) s.src = el.dataset.src
        else s.textContent = el.textContent
        s.async = false
        el.replaceWith(s)
      } else {
        el.previousElementSibling?.matches('.consent-platzhalter') && el.previousElementSibling.remove()
        el.hidden = false
        el.src = el.dataset.src
        el.removeAttribute('data-consent')
      }
    }
  }

  function platzhalter(iframe) {
    if (iframe.previousElementSibling?.matches('.consent-platzhalter')) return
    iframe.hidden = true
    const name = iframe.dataset.anbieter ?? 'einem anderen Anbieter'
    const box = document.createElement('div')
    box.className = 'consent-platzhalter'
    box.innerHTML = `<p>Hier ist ein Inhalt von <strong></strong> eingebunden. Beim Laden erhält der Anbieter deine IP-Adresse. Mehr in der <a href="${DATENSCHUTZ}">Datenschutzerklärung</a>.</p><button type="button">Inhalte laden</button>`
    box.querySelector('strong').textContent = name
    box.querySelector('button').onclick = () => speichern({ ...(lesen() ?? alle(false)), [iframe.dataset.consent]: true })
    iframe.before(box)
  }

  // Unter dem festen Banner Platz lassen, sonst verdeckt er am Seitenende Impressum, Widerruf und Kündigung.
  let banner = null
  const platz = new ResizeObserver(() => {
    if (!banner) return
    document.body.style.marginBottom = document.documentElement.style.scrollPaddingBottom = `${banner.offsetHeight}px`
  })
  function bannerWeg() {
    platz.disconnect()
    banner?.remove()
    banner = null
    document.body.style.marginBottom = document.documentElement.style.scrollPaddingBottom = ''
  }
  function zeigeBanner() {
    banner = document.createElement('section')
    banner.className = 'consent-banner'
    banner.setAttribute('aria-label', 'Cookie-Hinweis')
    banner.innerHTML = `
      <p class="consent-titel">Cookies und externe Dienste</p>
      <p>Mit deiner Einwilligung nutzen wir Dienste für ${optional.map((k) => DIENSTE[k].titel).join(' und ')}. Ohne sie funktioniert die Website genauso. Du kannst deine Auswahl jederzeit unter „Cookie-Einstellungen“ ändern. <a href="${DATENSCHUTZ}">Datenschutz</a> · <a href="${IMPRESSUM}">Impressum</a></p>
      <div class="consent-knoepfe">
        <button type="button" data-a="nein">Alles ablehnen</button>
        <button type="button" data-a="ja">Alles akzeptieren</button>
        <button type="button" data-a="mehr" class="consent-leise">Einstellungen</button>
      </div>`
    banner.onclick = (e) => {
      const a = e.target.dataset?.a
      if (a === 'nein') speichern(alle(false))
      if (a === 'ja') speichern(alle(true))
      if (a === 'mehr') einstellungen()
    }
    document.body.prepend(banner) // Vorn im DOM, damit die Tastatur zuerst hinkommt.
    platz.observe(banner)
  }

  function einstellungen() {
    const jetzt = lesen() ?? alle(false)
    const d = document.createElement('dialog')
    d.className = 'consent-dialog'
    d.setAttribute('aria-labelledby', 'consent-dialog-titel')
    d.innerHTML = `<form method="dialog"><h2 id="consent-dialog-titel">Cookie-Einstellungen</h2>
      ${Object.entries(DIENSTE).map(([k, v]) => `<fieldset><legend>${v.titel}</legend>
        <label><input type="checkbox" name="${k}" ${k === 'notwendig' ? 'checked disabled' : jetzt[k] ? 'checked' : ''}> ${k === 'notwendig' ? 'Immer aktiv' : `${v.titel} erlauben`}</label>
        <p>${v.text}</p>
        <ul>${v.dienste.map((s) => `<li><strong>${s.name}</strong> (${s.anbieter}): ${s.zweck}. ${s.speicher}</li>`).join('')}</ul></fieldset>`).join('')}
      <div class="consent-knoepfe">${optional.length ? `
        <button type="button" data-a="nein">Alles ablehnen</button>
        <button type="button" data-a="ja">Alles akzeptieren</button>
        <button type="button" data-a="auswahl">Auswahl speichern</button>` : ''}
        <button type="submit" class="consent-leise">Schließen</button></div></form>`
    d.onclick = (e) => {
      const a = e.target.dataset?.a
      if (!a) return
      const auswahl = a === 'auswahl' ? Object.fromEntries(optional.map((k) => [k, d.querySelector(`[name="${k}"]`).checked])) : alle(a === 'ja')
      d.close()
      speichern(auswahl)
    }
    d.onclose = () => d.remove()
    document.body.append(d)
    d.showModal()
  }

  const stil = document.createElement('style')
  // Farben an die Website anpassen. Ablehnen und Akzeptieren müssen gleich aussehen.
  stil.textContent = `
    .consent-banner,.consent-dialog,.consent-platzhalter{--c-text:#1a1a1a;--c-grund:#fff;--c-knopf:#1a1a1a;--c-knopftext:#fff;color:var(--c-text);background:var(--c-grund);font-size:1rem;line-height:1.5}
    .consent-banner{position:fixed;inset:auto 0 0 0;z-index:9999;padding:1rem max(1rem,calc(50vw - 24rem));border-top:1px solid #767676;max-height:80vh;overflow:auto;box-shadow:0 -4px 24px #0003}
    .consent-banner p{margin:0 0 .75rem}.consent-titel{font-weight:700}
    .consent-dialog{width:min(100% - 2rem,36rem);max-height:85vh;overflow:auto;border:1px solid #767676;border-radius:.5rem;padding:1.25rem}
    .consent-dialog::backdrop{background:#0008}
    .consent-dialog fieldset{border:1px solid #767676;border-radius:.375rem;margin:0 0 1rem;padding:.75rem}.consent-dialog legend{font-weight:700;padding:0 .25rem}
    .consent-platzhalter{padding:1.25rem;border:1px solid #767676}
    .consent-banner a,.consent-dialog a,.consent-platzhalter a{color:inherit;text-decoration:underline}
    .consent-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}
    .consent-knoepfe button,.consent-platzhalter button{flex:1 1 10rem;min-height:2.75rem;padding:.5rem 1rem;font:inherit;font-weight:600;color:var(--c-knopftext);background:var(--c-knopf);border:2px solid var(--c-knopf);border-radius:.375rem;cursor:pointer}
    .consent-knoepfe .consent-leise{color:var(--c-text);background:transparent}
    .consent-banner :focus-visible,.consent-dialog :focus-visible,.consent-platzhalter :focus-visible{outline:3px solid #0b57d0;outline-offset:2px}`

  function start() {
    document.head.append(stil)
    document.addEventListener('click', (e) => e.target.closest?.('[data-consent-oeffnen]') && einstellungen())
    const auswahl = lesen()
    freigeben(auswahl ?? alle(false))
    if (!auswahl && optional.length) zeigeBanner()
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start()
})()
