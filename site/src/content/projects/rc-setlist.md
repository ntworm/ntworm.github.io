---
title: "RC Setlist"
year: 2026
role: "Author"
country: "Palmas, Tocantins, Brazil"
type: "Ableton Live extension"
production: "1.4 · Source-available · PolyForm Noncommercial 1.0.0"
links:
  - url: "https://github.com/ntworm/rc-setlist"
    label: "GitHub"
  - url: "https://ntworm.github.io/rc-setlist/"
    label: "Landing"
  - url: "https://github.com/ntworm/rc-setlist/releases/latest"
    label: "Latest release"
tags: ["code", "ableton", "tool", "setlist"]
---

## RC Setlist

A source-available extension for <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> that turns the Arrangement's locators into a live show setlist. It reads the project's named cue points, builds an ordered setlist, and serves it on the local network as two web views: <code>/setlist</code> for the operator (next song, current lyrics, tempo, click, transport lock) and <code>/performance</code> for the stage (the next lines in large type and a QR code for phones on the same network). Lyrics come from synchronized <code>.lrc</code> files.

No cloud, no account, no telemetry: everything stays on the local network, so a show can run on a venue router or on a phone hotspot.

## Two computers

A second computer can follow the first. Each computer chooses its role, Master or Slave, and the master pairs a slave with one click. The controller phone talks to the master and to each slave directly, so if the master drops in the middle of a show, Stop and Play still reach the slaves.

## Standalone app

Out now, with its [own page](/work/rc-setlist-app) and a free 10-day trial: a standalone app that runs the show outside Live's extension host, with the show, the setlists, the settings and the network in one window, and the stage view on the phones through the QR code. It starts with Live; other DAWs come later.

## Status

- **Version**: 1.4, for Live 12.4.5+ Suite with Extensions
- **Platforms**: Windows validated; macOS experimental
- **Licence**: source-available, PolyForm Noncommercial 1.0.0
