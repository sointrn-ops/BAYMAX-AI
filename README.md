# Lily-Noir — White Lily Dream

An interactive Three.js scene featuring a bouquet of white oriental lilies on a dark background.

## Live site
https://sointrn-ops.github.io/Lily-Noir/

## Run locally
1. Open this repository in VS Code.
2. Start `index.html` with the Live Server extension.
3. Keep an internet connection active because Three.js and the flower model are loaded from external hosts.

## 3D flower model
The page loads the CC0 oriental lily GLB from Innerscene at runtime:
https://www.innerscene.com/tools/library/3d-parts/lily-lirio-flower-oriental-lily-stem-d422441e

The model is downloaded from:
https://www.innerscene.com/api/library/lily-lirio-flower-oriental-lily-stem-d422441e/download

If the model host is unavailable or blocks the request, the page displays a clear error instead of remaining on the loading message. Three.js modules are loaded from jsDelivr.

## Motion
The bouquet and individual stems sway gently; pointer movement subtly changes the view. The source GLB is static, so individual petals do not open and close.
