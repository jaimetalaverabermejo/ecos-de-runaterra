# Runaterra graphics · JO04 reference

Extracted from `9507d9a7b2a7db6b6f031eea0125f82f3bf99d11` (approved rice fields, with the new house). The active JO04 scene imports these functions; the map, terrain, collision, protagonist and animation logic remain in place. JO05 now uses the same component family through its own visual adapter; its map and navigation remain unchanged.

- `materials.mjs`: `textures(TH,kind)` returns procedural albedo, normal and roughness textures (0 soil, 1 timber, 2 rock, 3 other).
- `architecture.mjs`: `buildTerraceLodge(TH,unit,footprint,grain,slateMap,{top,scene})` produces the group and adds it to the scene. The caller owns footprint and collisions. Existing proportions are designed for the JO04 farmhouse footprint; test scaling and orientation on other maps.
- `vegetation.mjs`: `createHighCanopy(TH,unit,branchGeo,context)` takes the existing tree positions, terrain, instanced batches, and branch/leaf helpers. It returns a reversible toggle. This is a staged extraction, not a fully standalone tree generator.
- `atmosphere.mjs`: `makeIonia(TH,scene,sun,renderer,height,unit,map,{landmark,moteCount,fogDensity})` returns the render pass. Requires the original scene light, fog, WebGL shadow depth and grid water mask. Coordinates are passed by the caller; optional fogDensity defaults to the unmodified JO04 value (.016). The Placidium uses fewer motes and lower density for large open plazas.
- `ionia-preset.mjs`: regional constants; the original pass still contains baked-in shader/light parameters. Use the same lighting and fog, not a new unrelated shader.

- `placidium-look.mjs`: `createPlacidiumLook(TH,{grass,slate,planks})` supplies material variants, canopy detail, free-tile grass batches and wind clock for JO05. Canopy positions are local to the original tree group, with optional willow disabled. All navigation, ground heights, actors and portals remain owned by the map. Roof seam geometry is applied in the existing roof builder.

## Checks
Run `node prototype-3d/runaterra-graphics/validate-map.mjs` from repository root; pass an optional baseline `.mjs` path relative to the working directory to compare dense samples against a known-good version. Serve `prototype-3d/index.html` over HTTP with its vendor files/assets; play through paths, bridges, stairs, water edges and the farmhouse, and compare fixed views before/after. Never change `main` or publish without authorization.

`build-preview.py` can rebuild the specific existing self-contained `Navori_Casa.html` export by replacing the four extracted implementations in the bundled code. It intentionally rejects unexpected markers; for other versions use the current repository build process, not this patcher. It does not generate assets or change gameplay.

JO05 comparison: half-tile samples of free/valid/top/placPass and the route graph matched the reference, with 1,821 walkable tiles, 6,076 links and 166 walls. Four fixed camera positions rendered in Chromium with the packed original models.
