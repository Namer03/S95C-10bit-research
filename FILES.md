# TV files that were looked at

Samsung S95C, Tizen 9.0, firmware T-PTMCDEUC-0090, kernel 5.4.77.

Names only. The files themselves, decompiled code and disassembly belong to their owners and are not in this repository.

## Decompiled and read

### Kernel modules
| File | What it does |
|---|---|
| `sdp_drm.ko` | Display driver: video planes, scaler, picture memory, bit depth |
| `sdp_codec.ko` | Video decoders |
| `sdp_frc.ko` | Motion processing and output rate |
| `sdp_gpu.ko` | Graphics chip (Mali) |

### Display and picture memory
| File | What it does |
|---|---|
| `libhal-backend-tdm-vd.so` | Display backend |
| `libhal-backend-tbm-entry.so.2` | Picture memory backend |
| `libtdm.so.1` | Display manager |
| `libtdm-client.so.0` | Display manager, app side |
| `libtbm.so.1` | Picture memory |
| `libgfx-video-output.so.0` | Video output for apps |
| `libsec-video-drm-helper.so.0` | Helpers for planes and scaler |
| `libvideo-dp-control-impl-sec.so.0` | Display control |
| `libvideo-mm-control-impl-sec.so.0` | Video renderer and pictures for apps |
| `libvideoenhance.so.0` | Picture settings |

### Player and decoders
| File | What it does |
|---|---|
| `libesplusplayer.so` | Player, app side |
| `libespplayer-core.so` | Player core |
| `libtrackrenderer.so` | Track renderer |
| `libgstomx.so` | GStreamer to OpenMAX |
| `libgsttvvideosink.so` | GStreamer video output |
| `libgstvr360.so` | GStreamer, pictures for apps |
| `libvr360.so.0` | Pictures for apps |
| `libOMX.SDP.VR360DEC.Decoder.so.1` | Decoder that hands pictures to apps |
| `libOMX.SDP.DVDE.Decoder.so.1` | Decoder |
| `libSEC_OMX_Vdec.so.1` | Shared decoder code |
| `libSEC_OMX_OSAL.so.1` | Shared helpers |

### Searched for the order of the 10-bit samples (not found there)
| File | What it does |
|---|---|
| `sdp_vdsp.ko` | Signal processor, turns the decoder's blocks into lines |
| `sdp_pqe_dp.ko`, `sdp_pqe_frc.ko` | Picture quality |
| `sdp_npu.ko` | Neural processor |
| `sdp_extin.ko`, `sdp_tsd.ko`, `sdp_sys.ko`, `sdp_misc.ko` | Inputs, streams, system |
| `libt2d-api.so` | Factory tests, picture capture |
| `libsocpba.so.0` | Factory tests, picture measurement |
| `libvideo-capture.so.0`, `libvideo-capture-impl-sec.so.0` | Picture capture |
| `libcapi-video-capture.so.0` | Picture capture, app side |
| `librm-video-capture.so.0`, `librm-video-capture-impl-sec.so.0` | Capture for recording |
| `libcapi-rm-video-capture.so.0` | Capture for recording, app side |
| `libdisplay-capture-api.so.0` | Screenshots |
| `libdrm-util.so.0` | Display helpers |
| `libencoder-impl.so` | Video encoder |
| `libgstdirectvideosink.so` | GStreamer video output |

## Disassembled or searched only
| File | What it does |
|---|---|
| `libmali.so.0` | Graphics chip, app side |
| `libvideo-sink.so.0` | Video output control |
| `libvideo-dp-control.so.0` | Display control, app side. Name inferred from its functions |
| `libdali-extension-tv-photo.so.0` | Photo display |
