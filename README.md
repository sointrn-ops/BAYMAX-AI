# Lily-Noir — White Lily Dream

An interactive Three.js floral scene featuring a bouquet of white oriental lilies on a dark background.

## Run locally
Use VS Code with the Live Server extension and open `index.html`. Do not open it directly with `file://`.

## Model
The scene loads the CC0 oriental lily GLB from Innerscene at runtime:
https://www.innerscene.com/tools/library/3d-parts/lily-lirio-flower-oriental-lily-stem-d422441e

If the model source is unavailable or blocks cross-origin requests, the flowers will not load. The page uses Three.js modules from jsDelivr and Google Fonts.

## Current motion
The bouquet and individual stems sway gently; pointer movement shifts the view. The source model is static, so the petals do not independently open and close.
