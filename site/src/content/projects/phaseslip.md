---
title: "PhaseSlip"
year: 2026
role: "Author"
country: "Palmas, Tocantins, Brazil"
type: "Phase alignment for multi-mic recordings"
production: "1.0 · Free trials on Gumroad"
links:
  - url: "https://gabworm.gumroad.com/l/phaseslip-live-trial"
    label: "Ableton Live trial (10 days)"
  - url: "https://gabworm.gumroad.com/l/phaseslip-standalone-trial"
    label: "Standalone trial (10 days)"
  - url: "https://gabworm.gumroad.com/l/phaseslip-luna-trial"
    label: "LUNA trial (20 days)"
  - url: "https://github.com/ntworm/phaseslip-luna"
    label: "GitHub (LUNA Add On)"
tags: ["code", "ableton", "tool", "post-production", "phase"]
---

## PhaseSlip

A tool that lines up the phase of clips recorded by more than one microphone at once, such as the boom and the lavalier on the same line of dialogue, so the voice stays full when both play together. It works on the clips themselves, inside the session. It comes as an extension for <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> 12, as an Add On for LUNA and as a standalone app, each with a free trial; a plugin for hosts with ARA 2 is on the way.

## Why I built it

On every film and series I have worked on, dialogue arrives on at least two microphones: the boom above the actor and the lav on their chest. The two are never at the same distance, and that distance changes from one shot to the next. Played together without care, they cancel each other in places, and the voice turns thin and hollow. The fix is to slide each clip by a handful of samples, by ear and by eye, one clip at a time. It eats hours of an edit, and Live had no tool for it.

PhaseSlip does the measuring and leaves the decision to the ear. It compares every clip against a reference, finds the offset, and slides that clip alone; when the distance changes in the middle of a take, it splits the clip where it changes. The original audio files are never touched, and everything runs on the computer, with no account and no cloud.

## How it works

In Live, select a passage, right-click the tracks, and choose *PhaseSlip: Align phase*. A panel opens with every track and starts measuring on its own. You listen to the original against the aligned version, review the clips it is unsure about one at a time, adjust by hand where you disagree, and apply. When the engine has doubts, it says so in plain words, for example that two readings fit and you should listen to both. The same panel opens in every version.

It works beyond dialogue too: two mics on a guitar amp, a drum with two mics, a stereo pair that has to move together. It always checks the low end, so no correction takes the bass out of the mix, and every apply can be undone with the host's own undo.

## The engine

The measuring engine is also written in C++, for the plugin. On the 1,200 recording pairs of the test corpus it gives the same result as the original engine, 2.4 times faster.

## Status

- **Available now**: the Ableton Live 12 extension (Windows, 10-day trial), the standalone app (Windows, 10-day trial) and the LUNA Add On (20-day trial, also on UA Universe)
- **macOS**: the Live and standalone builds for Apple Silicon and Intel are in testing
- **In development**: an ARA 2 plugin in VST3 and AU
- **Licence**: each version has its own key and its own trial, one per computer; everything runs on the computer, and the only connection is the licence check
