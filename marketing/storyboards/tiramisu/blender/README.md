# Tiramisù Reel in Blender: look test

`tiramisu-blender-test.mp4` is a 2-second, 540 × 960 test for shot 8 (cocoa on the slice). It checks whether Blender can match the storyboard's watercolour card style.

How it's made:

1. `scene.py` builds the scene in Blender 5.3 and renders it with EEVEE:
   - The slice, plate, spoon and sieve are simple 3D shapes.
   - The materials use the "Shader to RGB" watercolour trick: the light becomes soft colour bands with noise-ragged edges, in the Daddolo palette.
   - The cocoa is a particle system falling from the sieve.
2. `watercolour-pass.py` runs on every frame afterwards:
   - wobbly edges
   - colour bleed and darker pigment at the edges
   - the pastel waves
   - grain from a real watercolour paper scan (ambientCG Paper001, CC0)

Run: `python scene.py -- <out-prefix> 540` using the `bpy` package (pip install bpy), then `watercolour-pass.py <in.png> <out.png>` on each frame. To use the pass elsewhere, edit the `PAPER` path in `watercolour-pass.py`.
