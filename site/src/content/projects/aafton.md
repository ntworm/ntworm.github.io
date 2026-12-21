---
title: "AAFton"
year: 2026
role: "Author"
country: "Palmas, Tocantins, Brazil"
type: "Session converter (Windows and macOS app)"
production: "1.0 · US$19.90 on Gumroad"
links:
  - url: "https://gabworm.gumroad.com/l/imubtk"
    label: "Buy on Gumroad"
  - url: "https://gabworm.gumroad.com/l/mzpwjg"
    label: "Free 10-day trial"
tags: ["code", "ableton", "tool", "post-production", "aaf"]
---

## AAFton

A converter for post-production sound sessions. It opens AAF sessions from DaVinci Resolve, Premiere Pro, Media Composer and Pro Tools in <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> 12, so an edit can be worked on in Live and sent back as AAF for the mix.

## Why I built it

I have spent years in film and series sound: editing the ambience beds of a TV series in Lisbon, directing sound on short films, finishing features here in Tocantins. Ableton Live is where I compose, design sounds, and think about a scene. The picture, though, always arrives as an AAF made for Pro Tools. On every job I had the same choice: rebuild the editor's session by hand in Live, clip by clip, or leave Live out of the film altogether.

AAFton is the bridge I needed. The editor's session opens in Live the way it was cut, with stereo pairs joined, fades in place, the media found, and the reference video lined up with the session's timecode. When the work is done, the set goes back to the mix room as an AAF that nobody has to repair. Production sound from the field recorder comes in too, organised by shooting day.

## What it does

- **AAF to Live**: turns an AAF into a Live 12 set, with every clip placed to the sample
- **Live to AAF**: writes the Live set back to AAF for the editor and the mix
- **Collect**: copies the media a session uses into one folder
- **Production audio**: places the recorder files from the shoot under the editor's clips
- **Reconform**: carries a Live set over to a new cut of the picture
- **Verify**: compares the start and end of every audio clip in the source and in the Live set, and writes a report

## Made to be trusted

A converter that moves a session by a few samples is worse than none: the dialogue slips off the lips and nobody notices until the mix. So AAFton checks its own work with Verify, and when something in the session cannot be carried over exactly, it stops and says what, instead of handing over a set that looks right and is not.

Four real Pro Tools sessions and one Premiere Pro session went to Live and back, checked file by file: every compared clip landed at zero samples of deviation. 29.97 drop-frame is counted exactly, without the 3.6 seconds per hour that a common shortcut drifts.

## Status

- **Version**: 1.0
- **Runs on**: Windows 10 or 11 (64-bit) and macOS on Apple Silicon or Intel, with Ableton Live 12
- **Licence**: US$19.90 for one computer, one-time payment, on Gumroad; the free trial is the full product for 10 days
