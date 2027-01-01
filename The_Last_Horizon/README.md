# The Last Horizon | Complete Campaign

This export contains the 25-chapter single-player browser game, including the editable source, art, audio, fonts, Three.js, build script and engine tests. It matches the game files published from commit e89a9cd93771080ea80a9d9b08579a65091d31a6. This guide and the local preview server are included for convenience.

## Run the game

1. Extract the ZIP. Open the extracted The_Last_Horizon folder in VS Code or a terminal. You should see this README beside serve.mjs.
2. With Node.js installed, run `node serve.mjs`. No npm packages or build step are needed to play the included version.
3. Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/) in a WebGL-capable browser. Choose Start campaign or use Chapter select. The Controls menu lists the keys. Press H for a hint and Esc to pause.
4. Press Ctrl+C in the terminal to stop the server.

If port 8080 is busy, run `node serve.mjs 8081` and use the address it prints. With Python 3 instead, run `python -m http.server 8080 --bind 127.0.0.1 --directory dist` from the same folder. On Windows you can substitute `py` for `python`.

Saves belong to the browser profile and site address, including the port. Your hosted game and this local copy have independent saves. Reuse the same local address to resume.

## Edit the game

The editable game code lives in dist alongside the built browser files.

| File | What to edit |
| --- | --- |
| dist/engine.js | 3D scenes, movement, combat, powers, camera and mission logic |
| dist/story.js | Chapter objectives, hints, dialogue and abilities |
| dist/lore.js | Character biographies and story data |
| dist/ui.js | Menus, checkpoints, controls, puzzles and presentation |
| dist/style.css | Typography, layout, HUD and responsive styling |
| dist/index.html | Page structure and game containers |
| dist/three.js | Bundled Three.js rendering library |
| dist/*.webp, *.mp3, *.woff2 | Images, audio and fonts |

After editing the source, run `node release.mjs` in the project folder and reload the browser. You can do this in a second terminal while the preview server is running. If you change an image or audio file and still see the old version, hard refresh the page.

The build creates files named campaign-<hash>.js, world-<hash>.js and horizon-<hash>.css. Edit the source files in the table instead of these generated copies. The build also updates the numbered HTML pages for older bookmarks. Earlier generated bundles are included to match the published game and keep cached links working.

## Check changes

Run `node check-release.cjs` from the project folder. This runs automated checks for progression, saves, encounters and all 230 checkpoints with a simulated renderer. Check graphics, sound and input in the browser as well. The included scripts were tested with Node.js 24.

To host your own copy, publish the contents of dist as a static website. The local preview server is for your own computer. Repository history and hosting account settings are excluded from this export.

## Bundled libraries and fonts

See dist/LICENSE.txt for Three.js and the separate license files in dist for Barlow, Orbitron and Rajdhani.
