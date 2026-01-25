# Little Fortunes

# Little Fortunes 🍪

## Over het project

**Little Fortunes** is een interactieve webapp waarin gebruikers een digitaal fortune cookie kunnen openen en een spreuk ontvangen. De app focust op micro‑interactie, eenvoud en speelsheid. De gebruiker kan verschillende thema’s kiezen (bijv. classic, unhinged, motivatie) en de spreuk kopiëren, opslaan of delen als afbeelding.

Dit project is gemaakt binnen het vak **Webprogramming (Course A – Custom Code)**.

---

## Functionaliteiten

* Fortune cookie openen met animatie
* Willekeurige spreuk per interactie
* Thema’s kiezen voor verschillende soorten spreuken
* Spreuk kopiëren naar het klembord
* Spreuk opslaan als afbeelding
* Spreuk delen als afbeelding
* Responsief ontwerp
* Toegankelijkheidsopties zoals `prefers-reduced-motion`

---

## Gebruikte technologieën

* **HTML** – structuur en content
* **CSS** – styling, layout en animaties
* **JavaScript** – interactie, state en logica
* **GitHub** – versiebeheer
* **Netlify** – hosting en deployment
* **Adobe Fonts (Typekit)** – typografie

---

## Structuur van het project

```
/ (root)
│── index.html        # HTML-structuur
│── styles.css        # Styling en animaties
│── app.js            # Interactie en logica
│── fortunes.js       # Fortune data per thema
│── _headers          # Content Security Policy (Netlify)
```

---

## JavaScript – globale uitleg

De JavaScript‑code is opgesplitst in twee delen:

* **app.js**: regelt alle interactie, zoals klikken, animaties, state‑management en gebruikersacties (kopiëren, opslaan, delen).
* **fortunes.js**: bevat alle spreuken, gescheiden per thema.

### State‑management

De applicatie werkt met een eenvoudige state:

* `closed`
* `half-open`
* `open`

Deze state wordt opgeslagen in een `data-cookie-state` attribute op het `<html>` element. CSS reageert hier direct op om animaties en zichtbaarheid te sturen.

---

## Thema’s

De app ondersteunt meerdere thema’s voor spreuken. Elk thema heeft een eigen lijst in `fortunes.js`. JavaScript bepaalt op basis van het actieve thema welke lijst wordt gebruikt om een willekeurige spreuk te tonen.

Er is bewust **geen externe API** gebruikt. Redenen hiervoor:

* eerst beter willen begrijpen hoe API‑sleutels veilig opgeslagen worden
* voorkomen van onverwachte kosten
* een lokale dataset was voldoende voor de functionaliteit

De code is wel voorbereid op mogelijke toekomstige uitbreiding met een API.

---

## Bewaar afbeelding – technische uitleg

De functie **“Bewaar afbeelding”** werkt volledig client‑side:

1. JavaScript maakt een onzichtbaar `<canvas>` element
2. De fortune‑tekst wordt op het canvas getekend
3. Het canvas wordt omgezet naar een PNG‑afbeelding
4. De browser start automatisch een download

Hierdoor is geen server of externe library nodig.

---

## Browser & performance aandachtspunten

* **Safari font‑issue opgelost** met `preconnect` en `crossorigin` voor Adobe Fonts
* **Content Security Policy (CSP)** ingesteld via Netlify `_headers` om externe resources veilig toe te staan

---

## Wat heb ik geleerd?

* Hoe ik een webapp online kan zetten met Netlify
* Hoe GitHub werkt en wat een repository is
* Hoe HTML, CSS en JavaScript samenwerken
* Hoe JavaScript UI‑interactie en state aanstuurt
* Dat webdevelopment toegankelijker kan zijn door te werken met AI‑tools en bestaande voorbeelden (“vibe coding”)

### Reflectie op JavaScript

Ik begrijp inmiddels de basis van JavaScript en wat het doet binnen een webapp. Ik kan de grotendeels code uitleggen, maar ik zou JavaScript nog niet volledig zelfstandig vanaf nul kunnen schrijven zonder hulpmiddelen.

---

## Toekomstige verbeteringen

* Verdere personalisatie van spreuken
* Eventuele API‑koppeling voor dynamische content
* Uitbreiding van accessibility‑features
* Betere foutafhandeling in JavaScript

---

## Auteur

Gemaakt door Julot van Santen

Vak: Webprogramming – GC
