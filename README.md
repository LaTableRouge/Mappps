# Mappps plugin

![WordPress Version](https://img.shields.io/badge/wordpress-%3E%3D%206.6-blue)
![Node](https://img.shields.io/badge/node-%3E%3D%2018-brightgreen)
![PHP](https://img.shields.io/badge/php-%5E8.0-blue)

Mappps, is a plugin designed to display maps with the help of Leaflet.
It's main purpose is to quickly make store locator for Wordpress websites.

## Development Guide

### Installing Dependencies

If not already done, run `npm install` and `composer install` in this directory (inside the Docker container when using the Docker environment).

### 🧙‍♂️ Development Scripts

The scripts are written in TypeScript (`.ts` / `.tsx`) and compiled with [@wordpress/scripts](https://www.npmjs.com/package/@wordpress/scripts) (Babel strips the types, no custom webpack config is needed).

| NPM Command          | Action                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| npm run build        | compiles the settings pages (`src/`) into the **build/** directory.                             |
| npm run watch        | same as `build`, recompiling on each change.                                                    |
| npm run build:blocks | compiles the blocks (`blocks/`) into the **build/blocks/** directory.                           |
| npm run watch:blocks | same as `build:blocks`, recompiling on each change.                                             |
| npm run typecheck    | type-checks the whole project with `tsc --noEmit` (the build does not check types).             |
| npm run lint:js      | lints and fixes the scripts (\*.ts, \*.tsx, \*.js, \*.jsx) with ESLint.                         |
| npm run lint:scss    | lints and fixes the styles (\*.scss) with Stylelint.                                            |
| npm run beautify:all | runs Prettier and the linters on the scripts, styles, JSON, Markdown and PHP files.             |
| npm run plugin-zip   | creates the plugin zip archive.                                                                 |

The CI (`.github/workflows/build-plugin.yml`) runs `npm run typecheck` before building.

### TypeScript

- The configuration lives in [tsconfig.json](./tsconfig.json) (strict mode, `allowJs` so JS and TS files can coexist).
- Shared types are in `src/types/` (`blocks.ts`, `map.ts`, `tile-layer.ts`, `global.d.ts` for the `window` globals and the `mppps-*` document events).
- Each block declares its attributes in `assets/scripts/types.ts`, matching its `block.json`.
- Shared helpers and hooks are in `src/helpers/scripts/` (`functions.ts`, `use-global-state.ts`, `use-queried-posts.ts`, `use-inner-blocks.ts`, `use-resize-observer.ts`).

### Creating REACT Blocks

Blocks should be created and edited in the `blocks/` directory ([see README](./blocks/README.md)).

### Translation

To generate the .pot file (from the plugin's directory):

```bash
wp i18n make-pot . lang/mappps.pot --domain=mappps --exclude=node_modules,vendor,lang --include=*.php,build --allow-root
```

To generate the translation json files for JS (from the plugin's directory):

```bash
wp i18n make-json lang/ --no-purge --allow-root
```

## Roadmap

- [x] Translation (English/French)
- [x] Edit part
- [x] Save part
- [x] Style desktop
- [x] Style mobile
- [ ] React 19 optimization update (waiting for @wordpress/scripts package dependencies to be updated)
  - <https://aleks-elkin.github.io/posts/2024-12-06-react-19/>
  - <https://dev.to/manojspace/react-19-automatic-optimization-goodbye-memo-usememo-and-usecallback-555h>
  - <https://dev.to/manojspace/react-19-vs-react-18-performance-improvements-and-migration-guide-5h85>

- [x] all blocks typescript conversion
  - [x] filters
  - [x] filters-toggle
  - [x] loader
  - [x] map
  - [x] mappps
  - [x] mappps-blocks
  - [x] markers
  - [x] mobile-toggles
  - [x] post-details
  - [x] post-template
  - [x] search-bar
  - [x] sidebar
- [ ] disable `allowJs` once the remaining JS (vendored `leaflet.markercluster`) is typed or isolated

### Documentation

Resources:

- [Leaflet](https://leafletjs.com/)
- [Leaflet GeoSearch](https://smeijer.github.io/leaflet-geosearch/)
- [React Leaflet](https://react-leaflet.js.org/)
- [React leaflet markercluster](https://www.npmjs.com/package/@changey/react-leaflet-markercluster)
- [Leaflet Providers](https://leaflet-extras.github.io/leaflet-providers/preview/)
