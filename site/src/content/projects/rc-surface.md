---
title: "RC Surface"
year: 2026
role: "Author"
country: "Palmas, Tocantins, Brazil"
type: "Ableton Live Extension"
production: "2.1 · Source-available · PolyForm Noncommercial 1.0.0"
links:
  - url: "https://github.com/ntworm/rc-surface"
    label: "GitHub"
  - url: "https://ntworm.github.io/rc-surface/"
    label: "Landing"
  - url: "https://github.com/ntworm/rc-surface/releases/latest"
    label: "Latest release"
tags: ["code", "ableton", "tool"]
---

## RC Surface

A source-available extension for <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> 12, under the PolyForm Noncommercial 1.0.0 license. It turns the browser of a phone or tablet into a control surface: pads, knobs, faders, XY pads, mixer, transport and track recording. Every control can move a Live parameter, play a MIDI note, launch a Session clip or jump to a locator, and the phone's motion sensors, microphone and camera can be mapped the same way. Nothing is installed on the phone: it opens the surface by scanning a QR code on the local network.

## The tabs

- **PERF**: 12 velocity and pressure pads in four modes (momentary, hold, toggle, burst), two XY pads (one static, one with physics), eight LFO and square-pulse toggles synced to Live, and snapshot slots.
- **MIX**: eight knobs and eight full-height faders, each mapped to anything in the Set.
- **SNP**: 16 snapshots of the surface, recalled with a morph time.
- **SNS**: the phone's accelerometer, gyroscope and 3D orientation, with posture calibration.
- **AUD**: live analysis of the phone's microphone, or of an interface input on a computer: twelve descriptors such as transients and kick and snare onsets, plus loudness with BS.1770 weighting. Only numbers leave the phone, never audio.
- **VID**: single-hand camera tracking on the phone (MediaPipe Hands), with continuous X, Y, Z, palm and face inputs and up to 15 learned poses that can trigger anything in Live.
- **REC**: a recording station on the phone. Each Live track has its own ARM, SOLO, MUTE and volume, and groups expand on the phone. Three views (Record, Arrangement, Clip) share one capture bar with pre-roll, number of passes, start and end markers and click, so a musician can arm, record and redo takes without walking to the computer.

Over the tabs sit **MAP**, to bind any control or sensor from the phone with Live on stage, **TRN** for transport and locators, **AUT** to record and loop XY gestures, synced to Live or free, and **CFG** to set up each pad, toggle and XY pad.

## Mapping

A control can move a Live parameter (**Bind**), play quantized MIDI notes (**Trigger Note**), fire Session clips (**Launch Clip**) or jump the playhead to one of the Set's locators (**Jump to Cue**), so a row of pads works as a row of song markers.

## Network

The Network tab picks the address the phone can reach, recognises a phone hotspot (iPhone or Android) and lists each address with its own QR code, so a show can run on the phone's own hotspot. On Windows it installs the firewall rule from the panel when it is missing. The computer creates its own local certificate; the phone installs it once from a QR code and then opens the surface without a warning.

## Status

- **Version**: 2.1.1, for Live 12.4.5+ Suite with Extensions; REC, SYNC, Launch Clip and Jump to Cue need AbletonOSC
- **Licence**: source-available, PolyForm Noncommercial 1.0.0
