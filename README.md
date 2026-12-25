# Ancient campaigns map

An interactive 3D map of ancient history for Latin students. Pick an event and step through it: the map flies to each place, draws the routes and shows Latin with a translation, charts, height profiles and battle plans.

## Events

- Caesar's Gaul, chapter by chapter (*Bellum Gallicum* 1.1–1.7)
- The Gallic War
- The First, Second and Third Punic Wars
- The Roman Civil War
- Alexander the Great

## Run it

It is a static site with no build step. To try it on your own computer, start a web server in this folder and open http://localhost:8000:

```
python3 -m http.server 8000
```

Opening `index.html` by double-clicking does not work, because browsers block the data files. The page loads the map library from unpkg.com and its fonts from Google Fonts, so it needs an internet connection.

## Publish it with GitHub Pages

In the repository, open Settings > Pages, choose "Deploy from a branch", then `main` and `/ (root)`.

## Change it

| File | What it holds |
| --- | --- |
| `data/events.json` | Every event and stop: text, Latin, translation, routes, charts |
| `data/places.json` | Ancient and modern place names |
| `data/areas.json` | Caesar's regions of Gaul |
| `figures.js` | Battle plans and diagrams |
| `app.js`, `app.css` | The map and the panel |
| `photos/` | Photographs shown at the stops (credits in CREDITS.md) |
| `tiles/` | Satellite pictures and heights, packed in sheets |

## Sources and credits

See [CREDITS.md](CREDITS.md).
