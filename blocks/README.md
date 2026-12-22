# React Blocks

- Blocks are created by referring to this [tutorial](https://developer.wordpress.org/block-editor/getting-started/create-block/), or by referring to an existing block in this directory.
- Blocks are written in TypeScript (`.ts` for logic, `.tsx` for files with JSX).

## File Structure

- 📂 your-block
  - 📂 assets
    - 📂 fonts
    - 📂 img
    - 📂 styles
      - editor.scss
      - style.scss
    - 📂 scripts
      - types.ts (block attributes, matching `block.json`)
      - edit.tsx
      - save.tsx
    - index.tsx
    - view.ts (optional, frontend script)
  - block.json (point `editorScript` / `viewScript` to the `.ts` / `.tsx` sources, the build rewrites them to `.js`)
  - render.php (optional)

## Conventions

- Register the block with `registerBlockType<YourAttributes>(metadata.name, { … })` and type the components with `BlockEditProps<YourAttributes>` / `BlockSaveProps<YourAttributes>`.
- Reuse the shared types (`src/types/`) and helpers (`src/helpers/scripts/`) instead of copying them between blocks.
- Import files without their extension (`./utils/utils`, not `./utils/utils.js`).
- `mppps/mappps` is the all-in-one block. It has its own copies of the map, sidebar and filters components, so changes made to the inner blocks of `mppps/mappps-blocks` are not shared with it.

## Compilation

- see [package.json](../package.json) (`npm run build:blocks`, `npm run typecheck`)

## Translation

- The translations for the blocks should be generated at the same time as those for the plugin (See [README](../README.md#translation))
