# Weapon assets

Both models below are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
GLB sources from [CodePawl / Objaverse Clean](https://huggingface.co/datasets/codepawl/objaverse-clean-glb).
Meshes joined by material, converted to metallic/roughness as needed, quantized
and compressed with Meshopt and WebP. Runtime scale and material response adjusted.

- `mp7.glb` — [Low Poly MP7A2](https://sketchfab.com/3d-models/1c279385747d413dbcddebe1a24151e8)
  by [austincford](https://sketchfab.com/austincford), source ID `low-poly-mp7a2-1c279385`.
- `rpg7.glb` — [Low-Poly RPG-7](https://sketchfab.com/3d-models/5243ac034391491f9a47f797ea212afe)
  by [TastyTony](https://sketchfab.com/TastyTony), source ID `low-poly-rpg-7-5243ac03`.

## Fallbacks

P90: Quaternius, Animated Guns Pack, CC0 1.0.
Original: https://quaternius.com/packs/animatedguns.html
GLB conversion: CodePawl, https://huggingface.co/datasets/codepawl/quaternius-glb
Download: https://huggingface.co/datasets/codepawl/quaternius-glb/resolve/main/engine/animatedguns__P90/animatedguns__P90.glb
SHA-256: 4cf14b0f412971b6e09e5815f80f193b5466c63b85b765556807d598a38535f1
The GLB conversion is used unchanged; runtime normalization, gunmetal recoloring and material adaptation occur in weaponAssets.js.

Launcher: original procedural design authored for this project in src/multiplayer/weaponModels.js.
