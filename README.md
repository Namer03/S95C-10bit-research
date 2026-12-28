# 10-bit pictures from an app on a Samsung S95C (Tizen 9): how far we got without root

An app on this TV can decode 10-bit video, but its picture reaches the screen in 8 bit. We looked for the place where the bits are lost and tested everything that needs no root.

**Result:** an app can put a correct 10-bit picture, subtitles included, into the TV's own video memory. The display driver still reads that memory as 8 bit. Changing this needs a patch of the driver, which **we have not tried**.

*Shown* = measured on the TV. *Read* = found in the TV's files. *Likely* = fits everything, not shown. *Unknown* = nobody knows yet.

## What we know
| Finding | How sure |
|---|---|
| Video that the TV decodes and shows itself keeps its 10 bits | Read |
| The driver marks every app picture as 8 bit (`__set_layer_info` in `sdp_drm.ko`, flag at dpdata +0x194, written by `sdp_dp_set_8bit_mode`) | Read |
| The same flag makes the copy of a decoded picture that the TV hands to an app 8 bit | Read (the flag), likely (the only cause) |
| Video memory has two line formats: 16 samples or 12 samples in 16 bytes | Read |
| 12 samples in 16 bytes is 10 bit | Likely |
| The GPU can write that format into the memory of both video planes, 1920x1080 | Shown |
| A real picture with libass subtitles survives it | Shown |
| The order of the bits the picture chip wants | Unknown |
| The picture chip shows such a picture | Unknown |
| The kernel accepts a patch | Unknown |

## What we measured
A real picture is packed into the 10-bit layout, unpacked again and compared with the picture before packing. Two ways to pack were tried: from a 16-bit RGB picture, and straight from the decoder's own samples with no picture in between. The second is both faster and exact.

Correctness (packed, unpacked, compared):

| | Main plane, H.264 10 bit | Second plane, HEVC 10 bit |
|---|---|---|
| Brightness values wrong | 0 of 2,073,600 | 0 of 2,073,600 |
| Colour values one 10-bit step off | 14 of 1,036,800 | 3 of 1,036,800 |
| Further off | 0 | 0 |
| Pixels 8 bit could not hold | 70% | not a fair test, the TV hands over 8 bit |

Speed, packing straight from the decoder's samples, while playing (24 pictures a second needed, one seek included):

| | Main plane, H.264 10 bit | Second plane, HEVC 10 bit |
|---|---|---|
| Time to pack, paused | 4.5 ms | 12.4 ms (20.5 with heavy subtitles) |
| Pictures a second, playing | 23.1 | 23.0 |
| Graphics-chip load | 10–16% | 57–65% |

Both nearly reach the 24 a second a 23.976 fps film needs. HEVC has less room to spare. The earlier RGB way was far slower (HEVC about 15 a second) and is not the way to do it.

## How to get the memory
1. Take the buffer as a plain dma-buf (`EGL_LINUX_DMA_BUF_EXT`, format AR24). As a TV surface the GPU compresses it without telling.
2. Line length: 2560 bytes on the main plane, 5120 on the second, for 1920 pixels.
3. Check the real size with the length of the dma-buf. The main plane's buffers are 16.6 MB, although the library asks for 2.07 MB.

## What is left
1. **HEVC needs two driver changes** (the copy handed to the app, and our picture to the plane). H.264 needs only the second.
2. The bit order. Reading the memory an app is given while the TV plays 10-bit video itself did **not** work: it was all zeros, though the same read returned a picture we had drawn there ourselves. So the TV keeps its own 10-bit lines elsewhere, or hides them from apps. The order is still unknown; a test picture would show it once the driver reads 10 bit.
3. Speed is solved (see above): pack straight from the decoder's samples.

## What the kernel allows (read with root, read only)
One read-only look with a root shell, changing nothing:

| | Found |
|---|---|
| Loading kernel modules disabled | No |
| Signed modules required | No switch set, and none of the 173 modules on the TV is signed — likely not required |
| Extra security modules | `capability` and `smack` only; no kernel lockdown seen |
| `/proc/kallsyms`, `/proc/config.gz` | Absent — the usual hooks (kprobes, livepatch) are likely missing too |

So a driver patch is not ruled out, but it cannot lean on the kernel's own hook tools. Still unknown: whether the TV loads a module of your own, whether the driver's code in memory is write-protected, and whether the chip's secure side watches it.

**Read [SAFETY.md](SAFETY.md) before touching the driver.** [FILES.md](FILES.md) lists the TV files we read, by name only.

## Tested on
One TV: S95C, firmware T-PTMCDEUC-0090, kernel 5.4.77. Other models and versions may differ. This repository contains no Samsung files or code.
