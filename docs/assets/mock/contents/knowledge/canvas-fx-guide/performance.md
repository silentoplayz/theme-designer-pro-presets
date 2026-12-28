# Keeping it light

1. Cap the pixel ratio: 2 for lines, 1 for soft glows
2. Draw a glow once into a small canvas and stamp it with drawImage
3. Typed arrays for particles, with a fixed number of them
4. No gradients, arrays or color strings inside the loop
5. Shaders at half size or less, scaled up
6. Move by elapsed time, 0.1 seconds per step at most. Frames are held while the page is hidden

Test it on the oldest laptop in the room, on battery, with a long chat open.
