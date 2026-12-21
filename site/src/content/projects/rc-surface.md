---
title: "RC Surface"
year: 2026
role: "Author"
country: "Palmas, Tocantins, Brazil"
type: "Ableton Live Extension"
production: "Live 2.1 · Source-available · PolyForm Noncommercial 1.0.0 · LUNA 1.0 · US$19.90"
links:
  - url: "https://github.com/ntworm/rc-surface"
    label: "GitHub"
  - url: "https://ntworm.github.io/rc-surface/"
    label: "Landing"
  - url: "https://github.com/ntworm/rc-surface/releases/latest"
    label: "Latest release"
  - url: "https://gabworm.gumroad.com/l/rc-surface-luna"
    label: "RC Surface for LUNA (US$19.90)"
  - url: "https://gabworm.gumroad.com/l/rc-surface-luna-trial"
    label: "LUNA free 30-day trial"
tags: ["code", "ableton", "tool"]
---

## RC Surface

A source-available extension for <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> 12, under the PolyForm Noncommercial 1.0.0 license. It runs inside Live on the official Extensions SDK and serves a control surface to the browser of a phone or tablet on the local network. The phone scans a QR code and opens the surface; there is no app to install. Every control on it can move a Live parameter (**Bind**), play quantized MIDI notes (**Trigger Note**), fire Session clips (**Launch Clip**) or jump the playhead to a locator (**Jump to Cue**), and all the mapping is done from the phone, with Live on stage.

The performance pages cover the usual ground of a controller. **PERF** has 12 velocity and pressure pads in four modes (momentary, hold, toggle and burst), two XY pads, one of them with physics (friction, bounce and trails), and eight LFO and square-pulse modulators synced to Live's tempo. **MIX** has eight knobs and eight full-height faders, **SNP** keeps 16 snapshots of the surface and morphs between them, and **SNS** turns the phone's accelerometer, gyroscope and 3D orientation into controls, with posture calibration so the resting position of the hand becomes the centre. Over the pages, **AUT** records a gesture on an XY pad and loops it, synced to Live or free, and **CFG** sets up each pad, modulator and XY pad one by one. What sets RC Surface apart are the three pages below.

## Camera (VID)

<figure><img src="/work/rc-surface/inline/vid.jpg" alt="The VID page: camera preview on the left, learned-pose cards and the live signal readouts on the right" width="1600" height="739" loading="lazy" /></figure>

The VID page turns one hand in front of the phone's camera into control signals. It runs Google's MediaPipe Hands in the browser, with the model bundled in the extension, so it works on a local network with no internet connection and no image ever leaves the phone. On phones the tracking runs in a background worker, so the rest of the surface keeps responding while the camera is on.

The page gives continuous signals: the palm's X and Y position, a depth value that rises as the hand gets closer, a wrist rotation, and a pinch clutch with three axes that hold their position when the pinch is released, so the next pinch carries on from where the hand left them. On top of that, it learns static poses: you show a hand shape three to six times, test it, and the pose becomes a trigger for anything in Live. Up to 15 poses can be learned. The tracking follows one hand on purpose, which keeps it light enough to run on a phone during a show.

## Microphone (AUD)

<figure><img src="/work/rc-surface/inline/aud.jpg" alt="The AUD page: the live timeline of the analysis on the left and the twelve detector cards on the right" width="1600" height="739" loading="lazy" /></figure>

The AUD page listens to the phone's microphone, or on a computer to any input the browser can see, such as an audio interface or a loopback, and analyses it in real time in the browser. The capture asks the browser to switch off echo cancellation, noise suppression and automatic gain, so the voice processing of the phone does not reshape the signal.

Twelve detectors come out of the analysis, each one a value from 0 to 1 that can be mapped like any other control, grouped in four families: **attacks** (transients, a kick detector in 35–100 Hz and a snare detector in 1.5–8 kHz), **tone** (brightness, spectral centroid and rolloff), **texture** (spectral flux, flatness and spread) and **bands** (low, mid and high loudness, K-weighted). A loudness meter with ITU-R BS.1770 weighting shows momentary, short-term and integrated loudness. Only numbers are sent to Live, never the audio. A clap, a voice or an acoustic instrument in the room can then drive a filter, open a send or fire a clip.

The extension itself cannot hear a Live track, because the Extensions SDK gives no access to the audio stream. For that, RC Surface ships a Max for Live device, **RC Audio Sender**, which sits on an audio track, follows the pitch of what it hears with Max's `fzero~` and sends it as MIDI notes to another track.

## Recording (REC)

<figure><img src="/work/rc-surface/inline/rec.jpg" alt="The REC page in Record view: REC and STOP, pre-roll, passes, start and end, the marker ruler and one row per Live track with ARM, SOLO, MUTE and volume" width="1280" height="592" loading="lazy" /></figure>

The REC page is a recording station for the musician who is recording themselves, away from the computer. It lists the Live tracks in the order of the Set, each with its own **ARM**, **SOLO**, **MUTE** and volume fader; groups open on the phone without changing anything in Live. **ARM ALL** arms every track at once, and **ARM MULTI** or **ARM EXCLUSIVE** decide whether arming one track disarms the others.

One capture bar is shared by three views. **Record** sets up a take: pre-roll of 1, 2 or 4 bars, the number of passes (1, 2, 3 or endless), the start and end taken from the Set's markers, and the metronome. **Arrangement** shows the markers and the clips on a timeline, with the takes of each lane, and **Clip** records into the Session. Safety comes first: the page never creates a track or a marker, opening it or changing view never arms anything or starts playback, and arming is blocked while the transport is running, because in Live that would start recording at once. REC reads the transport through AbletonOSC.

The network side was built for the stage. The Network tab picks the address the phone can reach, recognises a phone hotspot (iPhone or Android) and lists every address with its own QR code, so a show can run on the phone's own hotspot. The computer creates its own local certificate, which the phone installs once from a QR code. Version 2.1.1 runs on Live 12.4.5 Suite or later with Extensions; REC, sync, Launch Clip and Jump to Cue need AbletonOSC. The license is source-available, PolyForm Noncommercial 1.0.0.

## RC Surface for LUNA

Since December 2026 the surface also runs inside LUNA, Universal Audio's DAW, as an Add On: RC Surface for LUNA 1.0. It controls the LUNA session from the phone, with no separate app, and the phone connects over WebRTC on the same network. It needs LUNA 3.1.3 or later, and 3.1.4 or later for headphone access. It costs US$19.90 on Gumroad, one key per computer, and the free trial lasts 30 days. Failure reports are optional and off by default.
