---
title: "RC Setlist"
year: 2026
role: "Author"
country: "Palmas, Tocantins, Brazil"
type: "Desktop app for Ableton Live"
production: "1.0.1 · Windows, macOS in testing · US$19.90 · Free 10-day trial"
links:
  - url: "https://gabworm.gumroad.com/l/rc-setlist-trial"
    label: "Free 10-day trial"
  - url: "https://ntworm.github.io/rc-setlist-desktop/"
    label: "Product page"
tags: ["code", "ableton", "tool", "setlist"]
hideGallery: true
---

The band calls a different song and everyone waits while the drummer hunts for it in the Arrangement. RC Setlist is a window that sits beside <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> on Windows and turns the locators of the Set into a running order: songs, and the sections inside each song. Pick the next one, Live jumps to its locator on the global quantization, and with Count-in on, Play counts one bar in before the playback starts.

<figure><img src="/work/rc-setlist-app/inline/show.png" alt="The RC Setlist window on Windows, with the Show tab open: the current song and section at the top, the setlist in the middle and the guide, click, count-in and transport buttons at the bottom" width="438" height="932" loading="lazy" /></figure>

The app talks to Live through a Remote Script, RC Bridge, which it installs by itself on the first run, so the setlist on screen is always the one in the project that is open. Setlists can be reordered by dragging, saved per Set, and exported as a package or a CSV. Each section can loop a fixed number of times. A guide track and Live's metronome each have their own switch, and the transport and the song and section changes can be mapped to MIDI or to the keyboard.

## On stage

Lyrics are timed in a window of their own: play the song and press Space as each line comes in, or, to prepare in silence, pick the bar where each line starts. The result is a plain `.lrc` file. On show night the singer opens Display on a phone and reads the current line, while another phone can open Control and run the setlist and the transport from the stage, with a short hold on the buttons that would stop the song. Phones connect over HTTPS on the local network, a venue router or a phone hotspot, with no account and no cloud. A second computer can follow the first as a slave, for a backup rig that stays in step.

<figure><img src="/work/rc-setlist-app/inline/control.png" alt="The Control page on a phone, with the active song and section, tempo, show time, the current lyric line and the transport buttons" width="780" height="1688" loading="lazy" /></figure>

RC Setlist 1.0.1 is tested on Windows 10 and 11 with Ableton Live; the macOS build, for macOS 13 or newer, is still in testing. The licence is US$19.90, a one-time payment. The free trial lasts 10 days from the first activation, one per computer, and when it ends the stage pages stop until a paid key is activated, so rehearse the whole show inside those days rather than on the night of the gig. After activation the licence works offline for up to 14 days and renews itself when there is a connection. The extension for Live that came first, free for noncommercial use, still has [its own page](/work/rc-setlist).
