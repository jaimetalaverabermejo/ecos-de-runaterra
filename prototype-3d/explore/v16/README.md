# Ecos de Runaterra V16 — habilidades y efectos
Build: `node build.mjs Ecos_de_Runaterra_V15.html Ecos_de_Runaterra_V16.html`.
Test: `node --experimental-vm-modules test.mjs Ecos_de_Runaterra_V16.html`.

Maintains V15 world, menu, combat stats and skeletal clips. Removes basic attack from player and AI, including fallback clips. AI selects available Q/W/E/R; waiting is a fallback only if all skills are on cooldown. Switching, potions and fleeing remain.

Effects are original Three.js meshes, particles, electric arcs, trails, shields and rings, driven by clip progress and actual target IDs. Profiles cover Kennen, Lulu, Shen, Karma, Riven, Tristana and Veigar, including Riven's existing alternative R ID. Resources are disposed on action completion, restart and leaving combat. Existing authored combat effects and the previous prototype's pending special managers remain unchanged.

Automated tests: six scene modules, embedded script syntax, 29 profiles with real Three.js geometry, all phases and cleanup, AI actions. A visual browser test was attempted, but Chromium's executable was unavailable in the build environment. A manual QA pass remains necessary for appearance, clip timing and performance.
