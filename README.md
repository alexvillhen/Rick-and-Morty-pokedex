# Pokédex Multiverso

A Pokédex-style web app for the characters of *Rick and Morty*. Each character is shown as a card with their image from the [Rick and Morty API](https://rickandmortyapi.com/) and five stat bars: Fuerza, Inteligencia, Velocidad, Resistencia and Carisma.

The UI is in Spanish.

## Features

- Loads all characters from the API (826 across 42 pages) on startup.
- Each card shows the character's status, species, type, origin, episode count and stat bars.
- Search by name.
- Filter by status: Vivo, Muerto or Desconocido.
- Sort by:
  - Número (default)
  - Nombre
  - Promedio de stats
  - Estadísticas: pick one or more stats, reorder them to set priority, and choose ascending or descending for each one. The first stat in the list is the main sort key; the rest break ties.
- Broken images retry automatically up to three times. If they still fail, click the placeholder to try again.

## Running it

No build step or dependencies are needed.

1. Download or clone this folder, keeping its structure.
2. Open `index.html` in a browser.

You need an internet connection. The app fetches character data from the API and loads fonts from Google Fonts.

## Project structure

```
pokedex-rick-morty/
├── index.html      Page structure and controls
├── css/
│   └── styles.css  Styles and layout
├── js/
│   ├── data.js     API URL, stat names and the stat table
│   └── app.js      Data loading, cards, search, filters and sorting
└── README.md
```

## Stats data

The API does not include combat or personality stats, so the values in `js/data.js` are estimates based on the show's wikis and how each character behaves in the series. They are not official.

- Twenty-one main characters have hand-picked values in `TABLA`.
- Every other character gets a fixed value generated from their name, so it stays the same across visits.

To change a value, edit the array for that character in `TABLA`. Each array is ordered `[Fuerza, Inteligencia, Velocidad, Resistencia, Carisma]`, with values from 0 to 100.

## Limitations

- Stats are estimates, not canon.
- Images load from the API's servers. If the server limits requests, some images may need a click to reload.
- The app loads all characters at startup, so the first load can take a few seconds.
- It has no build step and no tests.

## Credits

- Character data: [Rick and Morty API](https://rickandmortyapi.com/)
- Fonts: [Bungee](https://fonts.google.com/specimen/Bungee) and [IBM Plex](https://fonts.google.com/specimen/IBM+Plex+Sans) via Google Fonts
- *Rick and Morty* is property of its creators and Adult Swim. This is a fan project and is not affiliated with them.
