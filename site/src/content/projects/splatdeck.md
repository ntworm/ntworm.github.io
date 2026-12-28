---
title: "SplatDeck"
year: 2026
role: "Author"
country: "Palmas, Tocantins, Brazil"
type: "Browser app for Gaussian splats"
# The app, its page, licence and status come from src/data/products.mjs.
links:
  - url: "https://github.com/ntworm/splatdeck"
    label: "GitHub"
tags: ["code", "gaussian-splatting", "real-time", "ableton", "live-visuals", "webgl"]
---

## SplatDeck

SplatDeck opens Gaussian splatting captures in the browser, moves a camera through them and puts light, fog, lines, expansion and glitch on their points. It can be played from the panel, from a tap on the image or from MIDI, and it saves the image as a PNG photo or a WebM video. There is nothing to install and no account: the <a class="entity-link" href="https://ntworm.github.io/splatdeck/app/?lang=en" target="_blank" rel="noopener noreferrer">app</a> comes with three captures and opens others in `.ply`, `.spz`, `.splat`, `.ksplat` and `.sog`. The file stays on the computer, because the app has no server.

It is drawn with <a class="entity-link" href="https://sparkjs.dev" target="_blank" rel="noopener noreferrer">Spark</a> on top of three.js, and the effects change the points of the capture themselves: their colour, brightness and position. The images on this page are the app running on *Carro*, a capture I made of an abandoned car.

<figure><video poster="/work/splatdeck/splatdeck.jpg" controls playsinline preload="none" width="1920" height="1080" aria-label="SplatDeck showreel: a car and two people captured in 3D, with light, fog and glitch" style="display:block;width:100%;height:auto"><source src="https://ntworm.github.io/splatdeck/assets/showreel-4k.mp4" type='video/mp4; codecs="av01.0.13M.10"' media="(min-width: 900px)"><source src="/work/splatdeck/splatdeck.mp4" type="video/mp4"></video></figure>

## Zones

A capture is a cloud of millions of points with no objects in it. The app divides it into three zones around one point: centre, around and back. A touch on the image moves that point and two faders size the zones, so the same effects fit any capture. Each effect says in which zones it acts, and a time sets how long it takes to dissolve in or out.

<figure><img src="/work/splatdeck/inline/zones-en.jpg" alt="The Effects tab of SplatDeck with the zone guides drawn around an abandoned car and the faders that size the zones" width="1600" height="900" loading="lazy" /></figure>

## Light

The light has three shapes, point, beam and ring, and sits in one of the zones. Four spotlights can be added to it, each one placed on the image and moving on the beat of the music. The light of the capture itself has a fader, so the place can go dark before the lamps come in.

<figure><img src="/work/splatdeck/inline/light-en.jpg" alt="The Light tab: an orange beam lights the car and the leaves around it, with the rest of the forest dark" width="1600" height="900" loading="lazy" /></figure>

## Fog

The fog is a cloud of points inside the capture, so it passes behind and in front of what is there. It stays at a fixed point, covers a whole zone or wanders inside it.

<figure><img src="/work/splatdeck/inline/fog-en.jpg" alt="A cloud of blue fog behind the car, in the dark forest of the capture" width="1600" height="900" loading="lazy" /></figure>

## Lines and expansion

The transformation lines cross the capture and take it apart into dust as they pass, with direction, speed, ripple, grain and chaos on faders. The world expansion spreads from the centre over the capture.

<figure><img src="/work/splatdeck/inline/lines-en.jpg" alt="Transformation lines crossing the ground in front of the car, which turns into dust where they pass" width="1600" height="900" loading="lazy" /></figure>

## Glitch

The glitch has three kinds: one shifts pieces of the capture, one makes them appear somewhere else, and one slides the blocks inside them. An object can be marked on the image, and then the glitch breaks it whole.

<figure><img src="/work/splatdeck/inline/glitch-en.jpg" alt="The glitch pulling strips of the forest and the ground across the image" width="1600" height="900" loading="lazy" /></figure>

## Camera, scenes and MIDI

The camera follows movements set by the user, an orbit, a line or a path through points, with a length in bars or seconds, or one of seven styles that move by themselves. A Set keeps up to 32 scenes, and a timeline automates up to 16 controls. From the timeline the app draws and records frame by frame, up to 3840 × 2160 at 60 frames a second, with an audio file if there is one.

<a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> plays the app through a virtual MIDI port, with no plugin, and with the MIDI clock on, camera and spotlights follow the bars and beats of the song. Physical controllers work too: press `M`, click a control and move a knob.

It runs in Edge or Chrome on a computer with a graphics card, and the screen adapts to the phone. It is free for noncommercial use under the PolyForm Noncommercial 1.0.0 license. The <a class="entity-link" href="https://github.com/ntworm/splatdeck" target="_blank" rel="noopener noreferrer">public repository</a> holds the page and the compiled app; the source code is closed.
