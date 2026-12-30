<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/walk-departures-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# Walk Departures Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=walk-departures-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/walk-departures-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/walk-departures-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/walk-departures-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

A **departure board that knows your way to the stop**: tell it how many minutes you walk, and it says when to leave.

![Preview](images/preview.png)

- **Leave in 4 min:** every departure shows when you have to go. The one you should leave for soon turns yellow.
- **Too late?** Departures you can no longer catch step back, cancelled ones are crossed out.
- **Planned time, delay and platform**, as far as your sensor knows them.
- **Filter** by line or direction, or group by direction.
- **Compact view** with just the next departure you can still catch.
- Texts in **all languages of Home Assistant**, following the user's language.

It reads sensors that keep their departures as a list in an attribute, such as those of DB Infoscreen, HVV, Berlin transport (BVG/VBB), Rejseplanen and many other public transport integrations.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **Walk Departures Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **Walk Departures Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=walk-departures-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

If the search does not find the card yet, add it once as a custom repository: ⋮ → *Custom repositories* → `https://github.com/matthiasnattke/walk-departures-card`, type *Dashboard*.

### 2. Manual installation

1. Download [`walk-departures-card.js`](https://github.com/matthiasnattke/walk-departures-card/raw/main/walk-departures-card.js) and, for languages other than English and German, [`walk-departures-card-lang.js`](https://github.com/matthiasnattke/walk-departures-card/raw/main/walk-departures-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/walk-departures-card.js` as *JavaScript module*.
4. Reload the browser.

## Options

All options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick a departure sensor.

| Option | Description |
|---|---|
| `entity` | Sensor with a list of departures (required) |
| `title` | Card title (`''` hides it) |
| `walk` | Minutes you walk to the stop |
| `count` | Departures shown, 5 by default |
| `lines` | Only these lines, separated by commas |
| `direction` | Only departures whose destination contains this text |
| `split` | `true` groups by direction |
| `compact` | `true` shows only the next departure you can catch |
| `style` | `bus` shows the green board with a stop sign, `train` (default) the blue one |
| `sleep_minutes` | When the next departure is further away than this, only one quiet line is shown. Off by default |
| `path` | YAML only: dashboard to open when the title is tapped, e.g. `/lovelace/traffic` |
| `attribute` | YAML only: attribute with the list, if the card does not find it |
| `delay_factor` | YAML only: `0.0166667` if your sensor reports delays in seconds |

```yaml
type: custom:walk-departures-card
entity: sensor.central_station
walk: 12
```

> [!TIP]
> Your sensor is not recognised? Open an issue and paste one entry of its attribute, then it can be added.

## Deutsch

Eine Abfahrtstafel, die deinen Fußweg kennt: Sie sagt bei jeder Abfahrt, wann du losgehen musst, und hebt die passende hervor. Verspätung, Ausfall und Gleis erscheinen, soweit der Sensor sie kennt. Einrichten lässt sich alles im grafischen Editor, die Texte folgen der Sprache des Benutzers.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- The board is a real list, delays are read out as words, and nothing depends on colour alone.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

![The card in Polish, Japanese, Hebrew and Greek](images/languages.png)

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
