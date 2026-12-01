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

An extension for <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a>, source-available under the PolyForm Noncommercial 1.0.0 license. It turns any phone browser into a wireless MIDI and sensor controller: 12 performance pads, two XY pads (one with physics), knobs and faders, sensor mappings (motion, orientation, audio, single-hand camera tracking), a recording station, and a mapping editor in the browser. Nothing is installed on the phone.

## Mapping

Every control is mapped from the phone, with Live on stage. A control can move a Live parameter (**Bind**), play quantized MIDI notes (**Trigger Note**), fire Session clips (**Launch Clip**), or jump the playhead to one of the Set's locators (**Jump to Cue**), so a row of pads works as a row of song markers.

## Network

The phone opens the controller by scanning a QR code on the local network. The Network tab recognises a phone hotspot (iPhone or Android), so a show can run on the phone's own hotspot, and on Windows it installs the firewall rule from the panel when it is missing. The computer creates its own local certificate; the phone installs it once from a QR code and then opens the controller without a warning.

## Status

- **Version**: 2.1.1, for Live 12.4.5+ Suite with Extensions; REC, SYNC, Launch Clip and Jump to Cue need AbletonOSC
- **Licence**: source-available, PolyForm Noncommercial 1.0.0
