# Bezel

**Clocks, calendars and weather, sharp on every screen.**

[![CI](https://github.com/ShazMoghaddam/bezel/actions/workflows/ci.yml/badge.svg)](https://github.com/ShazMoghaddam/bezel/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/bezel-tiles?color=4C8DFF)](https://www.npmjs.com/package/bezel-tiles)
[![XERJ Corpus Hub contributor](https://hub.xerj.org/contributors/ShazMoghaddam/badge.svg)](https://hub.xerj.org/contributors/ShazMoghaddam)

Bezel is a set of free, open-source web components: five tiles drawn entirely in vectors, so they stay crisp from a 120 px widget to a 4K desk display. Design one in the Studio, paste one line of HTML into any site, turn a spare iPad into a desk clock, or put tiles on your Mac desktop.

![Bezel tiles: a month calendar, a poster calendar and a dual time zone clock in a brushed metal case; a green numerals clock, an orange relief clock, a weather tile, a glance tile with an agenda and a dark classic clock with glowing numerals; then three new clock faces: chunky numbers cut into tiles, a plain round black clock and the time in tall words; then nine coloured circles, a grammar collage, scattered numbers, a 24-hour square, a dot grid and a perimeter clock](docs/bezel-tiles.png)

**[Open the Studio](https://shazmoghaddam.github.io/bezel/site/)** to design a tile and copy its code.

- **Sharp at any size.** Every face is SVG and CSS sized in container units.
- **Yours to style.** 10+ clock faces, eight colour palettes, any colour, a light and a dark colour set, five hand designs, six typefaces ready to go, rounder or squarer corners, and a black bezel, a brushed metal case or no frame at all.
- **Live data, no keys.** Weather and air quality from [Open-Meteo](https://open-meteo.com), free and keyless. Agendas from standard `.ics` calendar feeds.
- **Knows the special days.** Turn them on and the calendars mark days like Easter, Mother's Day and Thanksgiving for the UK, the US or both. The dates are worked out for any year, so there's nothing to update.
- **Speaks your language.** Dates, times and weather words in English, French, German, Spanish, Italian, Japanese and Persian.
- **Light.** About 40 kB gzipped with no dependencies and no build step. Every tile on a page shares one timer and pauses when off screen.
- **Accessible.** Each tile describes itself to screen readers and respects reduced-motion settings.

## Contents

- [Quick start](#quick-start)
- [The Studio](#the-studio)
- [The tiles](#the-tiles)
- [Options for every tile](#options-for-every-tile)
- [Colours and dark mode](#colours-and-dark-mode)
- [Typefaces](#typefaces)
- [Languages](#languages)
- [Weather and calendar data](#weather-and-calendar-data)
- [Desk display](#desk-display)
- [macOS desktop (Übersicht)](#macos-desktop-übersicht)
- [Frameworks](#frameworks)
- [Upgrading from 1.x](#upgrading-from-1x)
- [Development](#development)

## Quick start

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/ShazMoghaddam/bezel@v2.4.0/dist/bezel.min.js"></script>

<bezel-clock variant="relief" theme="ember"></bezel-clock>
<bezel-weather location="Lisbon"></bezel-weather>
```

That's all. Tiles are 320 px wide by default; set `--bezel-size` to change that:

```html
<bezel-clock style="--bezel-size: 480px"></bezel-clock>
```

Prefer a classic script tag? `dist/bezel.iife.js` registers the same elements and exposes a `Bezel` global.

With npm:

```sh
npm install bezel-tiles
```

```js
import 'bezel-tiles';                        // registers every element
import { time, weather } from 'bezel-tiles'; // helpers, if you want them
```

The package is also on the npm CDNs, so `https://cdn.jsdelivr.net/npm/bezel-tiles@2` or `https://unpkg.com/bezel-tiles@2` work in a script tag too.

## The Studio

The [Studio](https://shazmoghaddam.github.io/bezel/site/) is the easiest way to make a tile. Pick a component, then work through the tabs on the right while the preview updates beside them:

- **Style:** face, numerals, frame, size, corners and typeface
- **Colours:** every colour in one place, plus an optional dark mode set
- **Hands:** the hand design and seconds options, on tiles with a dial
- **Options:** what the tile shows, such as the date, special days on the calendars, a second time zone, the weather location or a calendar link
- **Time:** time zone, 12 or 24 hours, and language, wherever they change something

Time zones are picked by city. Search for a city or a country, such as Munich or Japan, and the list shows each place's local time and current offset. It covers about 300 well-known cities plus every zone your browser knows, and works with the keyboard and screen readers.

The Studio only offers settings that have a visible effect on the tile you're editing. When you're done, **Get the code** gives you the HTML, a desk display link, or an entry for the Mac widget. **Share** copies a link that opens your exact design in the Studio. The page address also updates as you work, so you can bookmark a design or come back to it later. Both leave out your calendar link, because a private one works like a password. The code and the desk display link do include it, so keep those to yourself.

## The tiles

### `<bezel-clock>`

A clock with 10+ faces. **Numerals**, with four huge overlapping numbers behind the hands; **Relief**, with numerals pressed into the surface that rise as the minute hand passes; **Classic**, a clean railway dial; **Dual**, two overlapping dials for two time zones in one landscape case; and the [newer faces](#the-newer-faces): **Tiles**, **Orbit**, **Stretch**, **Circles**, **Grammar**, **Scatter**, **Square**, **Dots** and **Perimeter**.

| Attribute         | Values                                         | Default            |
| ----------------- | ---------------------------------------------- | ------------------ |
| `variant`         | `numerals`, `relief`, `classic`, `dual`, `scatter`, `dots`, `circles`, `square`, `perimeter`, `grammar`, `tiles`, `orbit`, `stretch` | `numerals` |
| `numerals`        | `western`, `roman`, `persian`; Dots and Circles also take `none` | `western` (`none` on Dots) |
| `hands`           | `modern`, `lollipop`, `slender`, `outline`, `moon` | `modern`       |
| `theme`           | `sage`, `cobalt`, `ember`, `graphite`, `blush`, `stone`, `midnight`, `porcelain`, `onyx`, `moss`, `rose`, `phosphor`, `clay`, `gallery`, `plum` | depends on the face |
| `sweep`           | `smooth`, `tick`                               | `smooth`           |
| `hide-seconds`    | boolean                                        | off                |
| `hide-date`       | boolean                                        | off                |
| `second-timezone` | Classic and Dual: another city, e.g. `Asia/Tokyo` | Dual: `UTC`     |
| `second-label`    | name on the second dial                        | the city's name    |
| `lume`            | Classic and Dual: `green`, `blue`              | off                |
| `home`            | Dual only: `left`, `right`                     | `right`            |
| `hide-labels`     | Dual only: boolean, hides the city names       | off                |
| `label`           | Dual only: name on the home dial               | the city's name    |
| `palette`         | Dots, Circles, Scatter, Grammar: `vibrant`, `neon`, `pastel`, `subtle`, `spring`, `summer`, `autumn`, `winter` | `vibrant` (plain on Scatter) |
| `colors`          | Dots, Circles, Scatter, Grammar: your own colours, comma separated | the palette |
| `seed`            | Scatter and Grammar: a whole number that sets the arrangement | `7` |
| `color-by`        | Grammar only: `word`, `pos`                    | `word`             |
| `lines`           | Grammar only: any of `time`, `date`, `week`, `day` | all four       |
| `hide-tags`       | Grammar only: boolean, just the words          | off                |

**Hands.** `modern` is the slim original. `lollipop` has tapered batons, a pivot cap and a seconds hand that ends in a round dot. `slender` has fine needles that run just past the pivot, and a hairline seconds hand with a small round counterweight. `outline` is hollow, so a busy face shows through it, with an open ring on the seconds hand. `moon` is a classic dress-watch hand: fine, with an open ring near a pointed tip. All five work on every dial, including the one on `<bezel-glance>`.

**Second time zone.** On the Classic face, a second time zone replaces the 6 with a small dial showing the city and the time difference, for example "NEW YORK −5h". Roman numerals write four as IIII, as most clock dials do.

**Dual.** A 3:2 tile with round ends and two dials that overlap in the middle: Roman numerals on the left, Arabic on the right (`numerals="persian"` switches the right dial to Persian digits). One dial shows local time and is drawn in full; the other shows `second-timezone`, or UTC if you don't set one, and its dots stop where it tucks behind the first. `home` picks which side is local. Each dial carries a small city name, with the time difference on the second, and only the local dial has a seconds hand. The second zone's hour hand takes its own colour, `--bezel-zone`. Dual starts in the `porcelain` theme and the `metal` frame; `theme="onyx"` is its dark partner.

**City names.** Each dial is named after its time zone, so `Europe/Berlin` reads BERLIN. For a city that shares a zone, name it yourself: `timezone="Europe/Berlin" label="Munich"` on the home dial, or `second-label` on the second. The Studio does this for you when you pick a city.

```html
<bezel-clock variant="dual" second-timezone="America/New_York"></bezel-clock>
<bezel-clock variant="dual" theme="onyx" hands="slender" lume="blue" home="left" second-timezone="Asia/Tokyo"></bezel-clock>
```

**Glowing numerals.** `lume="green"` or `lume="blue"` makes the numerals glow, like a watch dial at night: green-white like vintage lume, or a cooler blue. Only the numerals glow; the dots, ticks and hands stay as they are. It shows best on dark colours such as `onyx` or `midnight`. Set `--bezel-lume` to any colour for a glow of your own.

#### The newer faces

![The newer clock faces: chunky numbers cut into tiles, a plain round black clock with the time in a small white circle, the time in tall words on purple, nine coloured circles, a grammar collage of tagged words, scattered numbers in summer colours, a red 24-hour square, a dot grid with autumn numerals and a dark perimeter clock in a metal case](docs/bezel-faces.png)

- **Tiles.** The time in chunky numerals, cut into a grid of rounded tiles. When the minute changes, the tiles slide, each row the opposite way to the one above, and the new time falls into place. `--bezel-ink` colours the hours and `--bezel-accent` the minutes. Starts in `clay`.
- **Orbit.** A plain round clock with no numbers. A small white circle glides round the rim once an hour, in step with the minute hand, with the time written inside it, so you can still read it at a glance. A red dot laps the dial once a minute in place of a seconds hand (`hide-seconds` removes it). Orbit has no frame unless you ask for one: just the dial and its shadow, on whatever page it sits on. `frame="device"` or `"metal"` adds a round rim. It's always round, so `--bezel-radius` does nothing here, and `--bezel-surface` colours the dial. Starts in `gallery`.
- **Stretch.** The time in words, in tall capitals that stretch to fill the screen: TEN, TWENTY, SIX. When the minute changes, the old word folds away as the new one grows in its place. `--bezel-accent` colours the hour and `--bezel-ink` the rest. The words are in English. Starts in `plum`.
- **Scatter.** The time in big bright digits, with a colon that blinks once a second, above a loose tumble of clock numbers, as if they'd been tipped out of a dial. Plain by default; add a `palette` and every number takes its own colour. Starts in `moss`, a green to near-black fade.
- **Dots.** A five-by-five grid of dots behind the hands, with the corners and the middle of each edge picked out in colour. `numerals="western"` (or `roman`, `persian`) swaps the dots at 12, 3, 6 and 9 for coloured numbers.
- **Circles.** Nine solid circles in a three-by-three grid, with the hands turning over the middle one. 12, 3, 6 and 9 sit in the middle of each edge and turn black or white to suit their circle; `numerals="none"` leaves them plain.
- **Square.** A 24-hour dial on a square: the hours round the outside, the minutes round a smaller square inside, both from 00 at the top. The hour hand goes round once a day and points straight at the hour; the current hour and minute light up in the accent colour. Starts in `rose`, with squarer corners.
- **Perimeter.** Everything runs round the edge: the time in words across the top, the digital time with the week and day of the year up the left, the date down the right and the year along the bottom. A marker travels round the middle once a minute with the seconds, or once an hour with the minutes if you add `hide-seconds`. Starts in `phosphor`.
- **Grammar.** The time, date, week and day of the year as a loose collage of words in chunky, serif and typewriter type, with some words tagged with their part of speech: *It* (pronoun) *is* (verb) *ten* (number) *past* (preposition) *eleven* (number). The time is always the biggest line, so it still reads at a glance. `color-by="pos"` gives each part of speech one colour; `lines` picks which lines show; `hide-tags` leaves just the words. The sentences are written by hand, so every tag is always right. The words are in English.

Scatter and Grammar look deliberately messy, but `seed` keeps the arrangement where it is from one minute to the next. Change the seed for a new one. Week numbers follow the ISO standard, so some years, such as 2026, have 53. All five hand designs work on Dots, Circles, Square and Orbit. With reduced motion turned on, Tiles and Stretch simply change and Scatter's colon stays still.

```html
<bezel-clock variant="orbit" hands="moon"></bezel-clock>
<bezel-clock variant="circles" palette="autumn" numerals="roman"></bezel-clock>
<bezel-clock variant="grammar" palette="neon" color-by="pos"></bezel-clock>
<bezel-clock variant="dots" numerals="western" hands="lollipop" colors="#e63946, #2a9d8f, #f4a261"></bezel-clock>
```

**Palettes.** Eight sets of twelve colours that each run all the way round the colour wheel, so there's always plenty of variety: `vibrant` (bold and saturated), `neon` (electric, best on dark faces), `pastel`, `subtle` (muted and earthy: brick, burnt orange, olive, slate, cocoa), `spring`, `summer`, `autumn` (rust, mustard, moss, plum) and `winter` (holly, frost, pine, midnight). `colors` replaces the palette with your own; a short list repeats. Text on a coloured shape switches between black and white by itself, so it stays readable whatever you pick.

### `<bezel-calendar>`

A month at a glance, with today's date set huge behind the grid.

| Attribute       | Values                                 | Default        |
| --------------- | -------------------------------------- | -------------- |
| `theme`         | `snow`, `ink`, `sorbet`, `forest`      | `snow`         |
| `week-start`    | `mon`, `sun`, or `0` to `6`            | from `locale`  |
| `month`         | `YYYY-MM` to pin a month               | current month  |
| `hide-time`     | boolean                                | off            |
| `hide-backdrop` | boolean, removes the giant day number  | off            |
| `special-days`  | `uk`, `us` or `uk us`                  | off            |

#### Special days

`special-days` puts a small dot by each special day, on this tile and on [`<bezel-poster>`](#bezel-poster). Hover over a marked day and a note opens with its name; click or tap it, or Tab to it and press Enter, and the note stays open. Escape or another click closes it.

```html
<bezel-calendar special-days="uk"></bezel-calendar>
<bezel-poster special-days="uk us"></bezel-poster>
```

- **Both:** New Year's Day, Valentine's Day, St Patrick's Day, Good Friday, Easter Sunday, Father's Day, Halloween, Christmas Eve, Christmas Day and New Year's Eve.
- **`uk` adds:** Mother's Day (in March), Easter Monday, the early May, spring and summer bank holidays, Bonfire Night, Remembrance Sunday and Boxing Day.
- **`us` adds:** Martin Luther King Jr. Day, Presidents' Day, Mother's Day (in May), Memorial Day, Juneteenth, Independence Day, Labor Day, Columbus Day and Indigenous Peoples' Day, Veterans Day and Thanksgiving.

With both on, the note says which country a day belongs to. The dates are worked out for any year, Easter included. The UK bank holidays are the England and Wales ones, and when a holiday falls on a weekend the dot stays on the day itself, not the weekday off given in its place. The names are in English.

### `<bezel-weather>`

Current conditions over a sky drawn from the live weather and time of day: sun, moon and stars, clouds, rain, snow, fog and storms.

| Attribute               | Values                                  | Default        |
| ----------------------- | --------------------------------------- | -------------- |
| `location`              | a place name, e.g. `Kyoto`              | London         |
| `latitude`, `longitude` | decimal degrees (skips the name lookup) |                |
| `units`                 | `metric`, `imperial`                    | from `locale`  |
| `refresh`               | minutes between updates, minimum 5      | `15`           |
| `hide-time`             | boolean                                 | off            |
| `still`                 | boolean, stops the sky animation        | off            |

Shows the temperature, today's high and low, the next sunrise or sunset, wind, humidity and air quality (European AQI for metric, US AQI for imperial).

### `<bezel-glance>`

A dashboard in one tile: the date, an analog clock, the weather, and either today's agenda or how far through the year you are.

| Attribute      | Values                                          | Default  |
| -------------- | ----------------------------------------------- | -------- |
| `theme`        | `mist`, `orchid`, `sand`, `slate`               | `mist`   |
| `hands`        | `modern`, `lollipop`, `slender`, `outline`, `moon` | `modern` |
| `ics`          | URL of an `.ics` calendar feed                  |          |
| `events`       | JSON array of `{ title, start, end, location }` |          |
| `max-events`   | number                                          | `3`      |
| `hide-weather` | boolean, shows the week number instead          | off      |
| plus `location`, `latitude`, `longitude`, `units` and `refresh` from `<bezel-weather>` | | |

Events that have finished drop off as the day goes on.

### `<bezel-poster>`

A month in oversized type, in the tradition of big wall calendars. Landscape (4:3) with no frame by default; its bezel, when you add one, matches a square tile of the same height.

| Attribute      | Values                              | Default        |
| -------------- | ----------------------------------- | -------------- |
| `theme`        | `noir`, `paper`, `signal`, `bone`   | `noir`         |
| `week-start`   | `mon`, `sun`, or `0` to `6`         | from `locale`  |
| `month`        | `YYYY-MM`                           | current month  |
| `no-highlight` | boolean, doesn't colour today       | off            |
| `special-days` | `uk`, `us` or `uk us`: see [Special days](#special-days) | off |

Pin a month and it makes a good print or poster at any resolution.

## Options for every tile

| Attribute    | Values                                        | Default                     |
| ------------ | --------------------------------------------- | --------------------------- |
| `frame`      | `device`, `bezel`, `metal`, `none`            | `device` (`none` on the poster and the Orbit clock, `metal` on the dual clock) |
| `theme`      | one of the tile's themes                      | the tile's default          |
| `dark-theme` | a theme to use in dark mode                   | none                        |
| `appearance` | `light` or `dark` to fix one look; leave it out to follow the device | follows the device |
| `timezone`   | any IANA zone, e.g. `America/New_York`        | the viewer's device         |
| `locale`     | a language tag, e.g. `fr-FR`                  | the viewer's browser        |
| `hour-cycle` | `12`, `24`                                    | from `locale`               |

`device` is a thin black bezel of even width with a camera dot and a soft shadow; `bezel` is the black border alone; `metal` is a brushed silver case lit from above, with the face set slightly into it; `none` is just the screen, for when the tile sits inside your own design. The frame is also exposed as CSS parts: `::part(frame)`, `::part(bezel)` and `::part(screen)`.

## Colours and dark mode

Pick a theme, then override any colour with CSS variables. Your values always win.

```css
bezel-clock.brand {
  --bezel-surface: #0f3d3e;
  --bezel-ink: #f1ede4;
  --bezel-hand: #f1ede4;
  --bezel-accent: #ff7a59;
}
```

**Dark mode.** Tiles follow the device's light or dark setting. Give a tile a `dark-theme`, or set any colour again with a `--bezel-dark-` prefix, and it switches by itself:

```html
<bezel-clock theme="porcelain" dark-theme="midnight"></bezel-clock>

<bezel-calendar style="--bezel-surface: #fff8ec; --bezel-dark-surface: #1a1410"></bezel-calendar>
```

In dark mode each colour comes from `--bezel-dark-*` first, then the `dark-theme`, then the normal colour, so a tile with no dark settings looks the same in both. Add `appearance="light"` or `appearance="dark"` to fix one look, for example on a desk display.

| Variable                         | What it sets                                         |
| -------------------------------- | ---------------------------------------------------- |
| `--bezel-size`                   | width of the tile (the height follows)               |
| `--bezel-aspect`                 | aspect ratio, e.g. `16 / 9`                          |
| `--bezel-radius`                 | corner radius in `cqw` (`22cqw` default); content moves in as corners get rounder. Square starts at `12cqw`; Orbit is always round |
| `--bezel-thickness`              | width of the black bezel (`1.7cqw` default) or the metal rim (`2.1cqw`) |
| `--bezel-font`                   | typeface for every tile                              |
| `--bezel-surface`                | screen background                                    |
| `--bezel-ink`                    | text and numerals                                    |
| `--bezel-accent`                 | highlights, the seconds hand, today                  |
| `--bezel-hand`                   | clock hands, on the clock and the glance dial        |
| `--bezel-zone`                   | dual clock: the second time zone's hour hand         |
| `--bezel-lume`                   | the glow colour for `lume`                           |
| `--bezel-today`, `--bezel-muted` | calendar: today's circle and other months' days      |
| `--bezel-soft`                   | glance: the clock plate                              |
| `--bezel-rule`                   | poster: the column rules                             |
| `--bezel-tint`                   | weather: recolours the sky but keeps clouds and light |
| `--bezel-numeral-weight`         | weight of the big numbers on the Numerals face       |
| `--bezel-dark-*`                 | any colour above, for dark mode                      |

## Typefaces

Bezel doesn't download fonts itself. On Apple devices it uses SF Pro, the system font; elsewhere it uses [Geist](https://fonts.google.com/specimen/Geist) if your page loads it. The Studio also offers these, and adds the line that loads your choice to the copied code:

| Typeface | Style |
| -------- | ----- |
| [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda) | elegant, like a fashion magazine |
| [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) | tall and slim, like a station sign |
| [Big Shoulders Stencil](https://fonts.google.com/specimen/Big+Shoulders+Stencil) | a bold, industrial stencil |
| [Fraunces](https://fonts.google.com/specimen/Fraunces) | a warm serif |
| [Nunito](https://fonts.google.com/specimen/Nunito) | a rounded sans |
| [Geist Mono](https://fonts.google.com/specimen/Geist+Mono) | fixed width |

Any other font works too: load it and set `--bezel-font`. The Tiles and Stretch faces draw their own numerals and letters, so they look the same everywhere and ignore it.

The Grammar face mixes three typefaces: `--bezel-font` used heavy for the chunky words, plus `--bezel-font-serif` and `--bezel-font-mono`. It looks best with [DM Serif Display](https://fonts.google.com/specimen/DM+Serif+Display) and [Space Mono](https://fonts.google.com/specimen/Space+Mono), which it uses when your page loads them. The Perimeter face uses `--bezel-font-mono` too.

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Space+Mono&display=swap">
```

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..800&display=swap">
<bezel-calendar style="--bezel-font: 'Fraunces', serif"></bezel-calendar>
```

## Languages

Month and day names, dates and times come from the browser's own `Intl` support, so they work in any language. The words Bezel draws itself (weather conditions, Sunrise, Wind, "Week 43", "All day" and so on) are translated into English, French, German, Spanish, Italian, Japanese and Persian, and fall back to English for other languages. Set `locale`, or leave it out to follow the viewer's browser.

## Weather and calendar data

**Weather** comes from Open-Meteo's forecast and air-quality APIs. Requests for the same place are shared between tiles and cached for 15 minutes. If the network fails, the tile shows plausible values marked **Sample**, so nobody mistakes them for real readings. Open-Meteo's free tier is for non-commercial use; see [their terms](https://open-meteo.com/en/terms) if you're building a product.

To supply your own data, assign it in JavaScript:

```js
document.querySelector('bezel-weather').weather = {
  place: 'Oslo', units: 'metric', temperature: -3, high: -1, low: -6,
  condition: 'Snow', sky: 'snow', isDay: false, humidity: 88, wind: 9,
  sunrise: ['2026-12-01T08:58'], sunset: ['2026-12-01T15:17'], aqi: 12, aqiScale: 'eu',
};
```

`sky` is one of `clear`, `partly`, `cloudy`, `fog`, `drizzle`, `rain`, `snow`, `storm`.

**Calendars.** `<bezel-glance>` reads events from the `ics` attribute, the `events` attribute or property, or raw `.ics` text assigned to the `icsText` property. The reader handles time zones, all-day events, cancellations, and daily, weekly, monthly and yearly repeats with exceptions.

Most private feeds (Google, iCloud, Outlook) don't let browsers fetch them directly. Three ways round that:

1. On a Mac, use the Übersicht widget: it downloads feeds with `curl`, which isn't restricted.
2. Fetch the feed on your own server and pass the text to `tile.icsText`.
3. Serve the feed through a proxy that adds an `Access-Control-Allow-Origin` header.

When a feed can't be read, the tile shows how far through the year you are instead.

## Desk display

`site/display.html` shows one tile full screen on black. It keeps the screen awake where the browser allows, hides the cursor when idle, goes full screen on tap, and shifts the tile a few pixels each minute so OLED screens don't burn in.

Every query parameter becomes an attribute, and parameters starting with `--` become CSS variables:

```
https://shazmoghaddam.github.io/bezel/site/display.html?tile=clock&variant=relief&theme=ember&--accent=%23ffffff
```

The Studio's **Desk display** card builds these links for you. On an iPad, open the link in Safari and choose **Share › Add to Home Screen** for a full-screen clock with no browser bars.

## macOS desktop (Übersicht)

<img src="docs/mac-widget.png" alt="Three Bezel tiles on a blue Mac desktop: a green clock with huge numerals, a night-time weather tile for London, and a pale blue tile with the date, a small clock, the weather and how far through the year it is" width="480">

`ubersicht/bezel.widget` is a ready-made [Übersicht](https://tracesof.net/uebersicht/) widget. Copy it into Übersicht's widgets folder and edit its `TILES` list; the Studio's **macOS desktop** card writes an entry for the tile you designed, colours included. See [`ubersicht/README.md`](ubersicht/README.md).

## Frameworks

Bezel elements are standard custom elements, so they work anywhere HTML does.

**React 19** passes attributes and properties to custom elements directly:

```jsx
import 'bezel-tiles';

export function DeskClock() {
  return <bezel-clock variant="numerals" theme="cobalt" style={{ '--bezel-size': '280px' }} />;
}
```

**Vue** needs to know the `bezel-` prefix is a custom element: set `compilerOptions.isCustomElement = (tag) => tag.startsWith('bezel-')`.

**Browser support:** current Safari (16.4 or later), Chrome, Edge and Firefox. Bezel uses container query units, `color-mix()` and Shadow DOM.

## Upgrading from 1.x

Version 2.0 replaces the time-based `night-theme` and `night-hours` attributes with dark mode that follows the device. If you used them, swap `night-theme` for `dark-theme` and remove `night-hours`. Anything pinned to `@v1.x` on jsDelivr keeps working as before. Everything else is unchanged.

## Development

```sh
git clone https://github.com/ShazMoghaddam/bezel.git
cd bezel
npm install
npm run serve        # http://localhost:4173/site/
npm run check        # build, run the tests, and check the size budget
```

```
src/
  core/        the base element, frame, hands, time, calendar maths, weather, .ics parsing, translations, special days
  tiles/       one file per element
  faces/       the newer clock faces, and helpers they share
site/          the website, Studio and desk display
docs/          the README image and social preview, with the pages that render them
ubersicht/     the macOS desktop widget
test/          node:test suites
```

Each tile extends `BezelElement`, which handles the frame, colours, shadow DOM, the shared ticker and visibility. A new tile needs a `template()` that returns its markup and an `update()` that moves whatever changes each tick. The bundle has a 45 kB gzip budget, checked in CI. A new clock face is a small object in `src/faces/` (`template`, `update` and its styles) added to `src/faces/index.js`. See [CONTRIBUTING.md](CONTRIBUTING.md).

**Releasing.** Bump the version in `package.json` and `src/index.js`, merge, then publish a GitHub release tagged to match (for example `v2.5.0`). The Release workflow checks the tag, runs the full check and publishes to npm.

## Credits

Weather data by [Open-Meteo](https://open-meteo.com) (CC BY 4.0). Typefaces Geist, Geist Mono, Fraunces, Nunito, Bodoni Moda, Barlow Condensed, Big Shoulders Stencil, DM Serif Display and Space Mono (SIL Open Font License). Designed and built by [Shaz Moghaddam](https://shazmoghaddam.github.io), London.

## Licence

[MIT](LICENSE)

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io/) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam/)
