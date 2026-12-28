# Before you go on from here

Nothing in this research changed the TV. The tests ran inside a normal app without root; root was used once, only to read system information. The next step, the display driver, is different.

## State
| Step | State |
|---|---|
| Find where app pictures become 8 bit | Read in the driver |
| GPU writes the 10-bit line layout into the TV's memory | Shown on the TV, both video planes, 1080p |
| A real picture with subtitles in that layout | Shown on the TV, compared value by value |
| Fast enough while playing | Yes, close to 24 a second on both, if the video renderer packs the picture itself. HEVC has little time to spare |
| Order of the ten bits that the picture chip expects | **Unknown** |
| The picture chip shows such a picture | **Unknown, never tried** |
| Module loading is switched off | No (read on the TV) |
| The kernel demands signed modules | Likely not: no such switch found, and none of the TV's 173 modules is signed |
| The kernel accepts a change of the driver | **Unknown, never tried** |
| The secure side of the chip watches the kernel | **Unknown** |

## What can go wrong
| Action | Risk |
|---|---|
| Changing the driver in memory | The TV can hang or restart |
| 10-bit copy of the TV's decoder with a wrong size | The chip **writes over other memory**. More dangerous than showing our own picture |
| 3840x2160 | A 10-bit picture does not fit the driver's 8-bit slot size. Do not try |
| Reading registers of a block that is switched off | Can hang the chip |
| Writing anything to the TV's storage | A restart no longer brings the original back. Never do it |

## Traps we fell into
- **"The GPU reads back what it wrote" proves nothing.** Memory taken as a TV surface (`EGL_TIZEN_image_native_surface`) was compressed by the GPU (AFBC). It read its own data back correctly, but the bytes in memory were not the picture. Take the memory as a plain dma-buf and look at it in a second way.
- **`tbm_bo_size` is no size check.** It can repeat what you asked for. Ask the kernel: the length of the exported dma-buf.
- **`glReadPixels` straight from the main plane's slots crashed the app.** Cause unknown. Let the GPU copy the picture into memory of its own first.

- **Colours outside 0..1.** Cut them before averaging 2x2 pixels to one colour value, not after. The GPU's filter averages first.
- **Measure playing, not only single pictures.** Our first playing test drew each picture twice and its numbers were worthless.

- **`/proc/kallsyms` and `/proc/config.gz` do not exist on this TV.** Ready-made ways to hook a kernel function (kprobes, livepatch) are probably missing too.
- **The processor may not read the main plane's memory.** Doing so ended our app each time. Copy it with the graphics chip first and read the copy.
- **The TV's own 10-bit lines are not in the memory an app gets for the main plane.** While the TV showed a 10-bit clip itself, all eight places held only zeros; with a picture drawn by our app, the same read returned the picture. So the bit order cannot be read that way.
- **Debug files are not harmless.** Several of `sdp_frc.ko` read or even write hardware registers when they are only opened for reading, for example `crc`, `pixel_measure` and `data_dump`.

## Rules we would follow for the driver
1. Compare the driver with the exact version studied. Any difference: stop.
2. Change memory only, never storage, and never start it by itself with the TV.
3. An undo that runs in the kernel after a few seconds, also if the app crashes. Test the undo with a harmless change first.
4. Our own picture first (Hi10P). The decoder's copy only after that works.
5. First picture: a still test pattern for a few seconds, 1920x1080, not rotated.
6. Never while somebody is watching.
