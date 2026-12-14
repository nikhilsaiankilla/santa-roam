# santa-roam

Give a pixel Santa the run of your website. He walks on headings, peeks over cards, leaves clickable presents and occasionally takes the sleigh out.

Free under MIT. One browser script, zero runtime dependencies, no backend, accounts or analytics.

> GIF placeholder · Santa peeks over a card and ducks away.
>
> GIF placeholder · A sleigh delivery opens into pixel confetti.

## Install

Build with `npm ci` and `npm run build`. Copy `dist/santa-roam.js` into your site's public directory and add this tag to the page.

```html
<script defer src="/santa-roam.js"></script>
```

Once version 1.0.0 is published to npm, the equivalent pinned jsDelivr tag will be available.

```html
<script src="https://cdn.jsdelivr.net/npm/santa-roam@1.0.0/dist/santa-roam.js"></script>
```

Use a classic script so the widget can read its own attributes. Include it once. In a Next.js App Router layout, use `next/script` with `src="/santa-roam.js"` and the same data attributes.

## Settings

| Script attribute | Default | Meaning |
| --- | --- | --- |
| `data-size` | 4 | Integer pixel scale from 1 to 12. Santa is 64 CSS pixels tall at 4. |
| `data-speed` | 1 | Walking speed multiplier from 0.1 to 5 |
| `data-start` | random | left, right or random |
| `data-sound` | off | on or off. Laughter requires user interaction. |
| `data-sleigh-interval` | 60 | Seconds between flights. 0 disables flights. |
| `data-gift-message` | Happy holidays! | Plain text shown on opening a present |
| `data-gift-link` | unset | Optional HTTP(S) or relative link that opens in a new tab |
| `data-gift-frequency` | 12 | Seconds between regular drop attempts. 0 leaves only sleigh deliveries. |
| `data-max-gifts` | 3 | Maximum simultaneous gifts, 0 to 30. 0 disables all gifts. |
| `data-credit` | on | on or off for the maker link in Santa's popup |

Gifts need free visible platforms. They expire after 30 seconds. A flight attempts one to three drops within the same cap.

## Page hooks

| Element attribute | Effect |
| --- | --- |
| `data-santa-land` | Offer the top edge as a platform. |
| `data-santa-hide` | Let Santa peek around this element. |
| `data-santa-gift` | Give this platform priority for deliveries. |
| `data-santa-chimney` | Let Santa disappear here and emerge elsewhere. |
| `data-santa-ignore` | Exclude the element and its descendants from discovery. |

```html
<article data-santa-hide data-santa-gift>Holiday special</article>
<section data-santa-ignore>Checkout</section>
<script defer src="/santa-roam.js" data-gift-message="Enjoy your surprise!" data-gift-link="/holiday" data-credit="off"></script>
```

Headings, navigation, buttons, images and large bordered or shadowed cards are also discovered automatically. Leave at least one Santa width on the edge and one Santa height above it. Discovery reads the main document. It does not traverse frames or shadow trees.

## Controls and privacy

Click Santa to wave, toggle sound or close the widget. Closing stores `santa-roam:closed` in the site's local storage if available. Clear that key to restore automatic startup. Audio is synthesized locally. The widget makes no network requests after loading.

The fixed overlay is hidden from assistive technology. Keep essential offers and links available in regular page content. Reduced motion keeps Santa still in a corner. Animation pauses in hidden tabs. Sustained slow frames reduce effects after three seconds and stop the widget after three more.

## Browser API

```js
window.SantaRoam.stop()
window.SantaRoam.start()
window.SantaRoam.setConfig({ size: 5, speed: 1.5, sleighInterval: 20, sound: "off" })
window.SantaRoam.debug = true
```

Use camelCase keys without the data prefix. Settings merge and restart the widget. Explicit startup works for the current page even after dismissal. Debug outlines scanned platforms.

## Development

Use Node 24 and a local Google Chrome installation for browser checks.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Build the widget and serve the Vite demo. Rebuild after editing the widget. |
| `npm run demo` | Build the static demo in demo/dist |
| `npm run build` | Bundle one minified IIFE with esbuild and enforce the 25,000-byte gzip limit |
| `npm run typecheck` and `npm run lint` | Check TypeScript and ESLint |
| `npm test` | Run animation, interaction, storage and safety checks |
| `npm run test:hosts` | Build the Next.js fixture and test five layouts plus a blank page |
| `npm run test:demo` | Check mobile and desktop controls and run Lighthouse |
| `npm pack --dry-run` | Inspect the npm payload before publishing |

The demo uses an eight-second gift timer and a twenty-second sleigh interval. Its fonts, artwork, donation badge and build tools stay out of the widget.
