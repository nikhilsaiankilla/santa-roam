# santa-roam

Give a pixel Santa the run of your website. He walks on headings, peeks over cards, leaves clickable presents and occasionally takes the sleigh out.

Free under MIT. One browser script, zero runtime dependencies, no backend, accounts or analytics.

> GIF placeholder · Santa peeks over a card and ducks away.
>
> GIF placeholder · A sleigh delivery opens into pixel confetti.

## Install

Add one script anywhere in the page.

```html
<script src="https://cdn.jsdelivr.net/gh/nikhilsaiankilla/santa-roam@v1.0.0/dist/santa-roam.js"></script>
```

Pin a release tag or replace `v1.0.0` with a full commit hash. jsDelivr serves the committed file from GitHub as JavaScript. [GitHub Pages](https://nikhilsaiankilla.github.io/santa-roam/) hosts the demo and a [second copy](https://nikhilsaiankilla.github.io/santa-roam/dist/santa-roam.js) that follows the latest deployment. For self-hosting, download the file from [Releases](https://github.com/nikhilsaiankilla/santa-roam/releases).

Use a classic script so the widget can read its own attributes. Include it once. In a Next.js App Router layout, use `next/script` with `src="/santa-roam.js"` and the same data attributes.

## Settings

| Script attribute | Default | Meaning |
| --- | --- | --- |
| `data-size` | 4 | Integer pixel scale from 1 to 12. Santa is 96 CSS pixels tall at 4. |
| `data-speed` | 1 | Walking speed multiplier from 0.1 to 5 |
| `data-start` | random | left, right or random |
| `data-snow` | off | Light snow, up to 60 flakes, reduced to 15 on slow devices |
| `data-sound` | off | on or off. Laughter requires user interaction. |
| `data-sleigh-interval` | 60 | Seconds between flights. 0 disables flights. |
| `data-gift-message` | Happy holidays! | Plain text shown on opening a present |
| `data-gift-link` | unset | Optional HTTP(S) or relative link that opens in a new tab |
| `data-gift-frequency` | 12 | Seconds between regular drop attempts. 0 leaves only sleigh deliveries. |
| `data-max-gifts` | 3 | Maximum simultaneous gifts, 0 to 30. 0 disables all gifts. |
| `data-credit` | on | on or off for the maker link in Santa's popup |

Santa can sprint with a gift, slip on ice, throw a snowball, check his list, sip cocoa, make a snow angel or build a snowman. Watch for Rudolph, a waving elf and seasonal greetings. Move quickly toward Santa to chase him, or click him five times to see his jetpack.

Gifts need visible platforms at least 80 pixels wide. Five percent of normal gifts are golden. Opening one sets off fireworks and calls the sleigh. A spill rolls out two to four gifts, subject to space and the configured cap. Special deliveries can replace existing gifts. They expire after 30 seconds. A flight attempts one to three drops within the same cap.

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
window.SantaRoam.trigger("giftRun")
window.SantaRoam.destroy()
```

Use camelCase keys without the data prefix. Settings merge and restart the widget. Explicit startup works for the current page even after dismissal. Debug outlines scanned platforms.

Destroy releases the overlay, animation, observers, listeners and audio. Use start or setConfig to create a new instance. Repeated script loads and starts leave an active instance alone.

## Recording

[Play the 30-second showcase](https://nikhilsaiankilla.github.io/santa-roam/?showcase=1) or use the playground dropdown. Triggers return false when unavailable, including reduced motion or missing platforms. Direct commands take priority over the current scene and bypass random cooldowns.

- Movement and travel include `wave`, `hop`, `peek`, `chimney`, `sleigh`, `idle` and `fall`.
- Gifts and reactions include `giftRun`, `slip`, `golden`, `chased`, `snowball`, `nice` and `dizzy`.
- Breaks and visitors include `cocoa`, `angel`, `snowman`, `rudolph`, `elf` and `holiday`.

## Development

Use Node 24 and a local Google Chrome installation for browser checks.

| Command | Purpose |
| --- | --- |
| `node --run dev` | Build the widget and serve the Vite demo. Rebuild after editing the widget. |
| `node --run demo` | Build the static demo in demo/dist |
| `node --run build` | Bundle one minified IIFE with esbuild and enforce the 35,000-byte gzip limit |
| `node --run typecheck` and `node --run lint` | Check TypeScript and ESLint |
| `node --run test` | Run animation, interaction, storage and safety checks |
| `node --run test:hosts` | Build the Next.js fixture and test five layouts plus a blank page |
| `node --run test:showcase` | Check cue timing and gifts at phone and desktop widths |
| `node --run test:demo` | Check mobile and desktop controls and run Lighthouse |


The demo uses an eight-second gift timer and a twenty-second sleigh interval. Its fonts, artwork, donation badge and build tools stay out of the widget.

## Releases

The repository is public for reading and forking. Keep main protected, restrict write access to maintainers and enable GitHub Actions for Pages. No personal access tokens belong in the repo.

1. Update the version and pinned links, run the checks, and commit the regenerated `dist/santa-roam.js` with the source.
2. Merge to main, then tag that commit with a new version, for example `git tag -a v1.0.1 -m v1.0.1` and `git push origin v1.0.1`.
3. The release workflow checks the bundle, attaches it to the GitHub Release and deploys Pages. Verify the pinned URL on a blank page. Never move a published tag.
