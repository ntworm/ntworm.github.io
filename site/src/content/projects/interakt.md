---
title: "INTER:AKT"
year: 2026
role: "Author"
country: "Palmas, Tocantins, Brazil"
type: "Real-time visuals for Gaussian splats"
production: "In development · private repository"
tags: ["code", "gaussian-splatting", "real-time", "ableton", "live-visuals", "webgl"]
---

## INTER:AKT

A control panel in the browser for Gaussian splat captures, built to play them live to music. It loads up to two splats of real places, draws them with <a class="entity-link" href="https://sparkjs.dev" target="_blank" rel="noopener noreferrer">Spark</a> on top of three.js, and puts light, fog, glitch and camera on top of the capture. <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> drives all of it: every control answers to a MIDI CC arriving through a virtual port, so the same clip that automates the lights can move the image. It runs locally in Edge or Chrome, and nothing is fetched from the network during a show.

The images on this page are screenshots of the app running on the capture of *Luz & Breno*, taken on my machine.

## Zones

A capture is a cloud of millions of points with no objects in it, so I cut it by depth: FRENTE, MEIO and FUNDO. Each effect says in which of the three it acts, and a time next to them sets how long the effect takes to dissolve in or out. So the fog can sit in the back of the image while the lines cross only the front.

<figure><img src="/work/interakt/inline/zonas.jpg" alt="The Visual tab of INTER:AKT with the zone guides drawn over the capture and the list of zone effects on the right" width="1600" height="900" loading="lazy" /></figure>

## Lights

The light is made of points too: the effect changes the colour and brightness of the capture's own splats, so nothing is drawn over the image.

**Directional lights.** There are four, and I place each one by clicking on the image and aim it with a second click. Each has height, reach, strength, opening and edge, and a set of moves taken from the LumiKit show library (back and forth, figure eight, up and down, wave, star, cross, random, free). The move runs in beats of the Live tempo, can pulse on the beat, and the four can chase each other. The lights can be edited one at a time, in pairs or all together.

<figure><img src="/work/interakt/inline/focos.jpg" alt="The four directional lights panel: moves, beats per lap, chase and colour, with the light falling on the capture" width="1600" height="900" loading="lazy" /></figure>

**Shadows.** People in the capture stop the light. The app bakes one shadow per lamp position from a grid of the capture, so a person standing in front of a lamp shades what is behind them.

**Show rig.** For the SOPRU show, the panel draws the eleven fixtures of the real rig, read from the DMX the lighting software sends out, with the moving heads hung on their motors. The fixtures follow the same DMX that goes to the real lights.

**G-LUZ.** A single light with three shapes, point, beam and ring, placed in a zone.

<figure><img src="/work/interakt/inline/g-luz.jpg" alt="A warm G-LUZ lighting the two people in the capture while the rest stays dark" width="1220" height="852" loading="lazy" /></figure>

## Fog

The fog is a cloud of its own points, not a layer over the screen, so a beam of light can cross it and show up as a beam. It has three modes: fixed point, covering the whole zone, or wandering inside it. It takes the colour of the lamps that reach it, and when the target moves it glides to the new place instead of jumping. Points within thirty centimetres of the camera dissolve, so the camera never ends up inside a lump.

<figure><img src="/work/interakt/inline/nevoa.jpg" alt="A cloud of blue fog hanging in the forest of the capture" width="1220" height="852" loading="lazy" /></figure>

## Glitch

Three kinds, picked by a knob: DESLOCAR moves a piece of the capture to the wrong place and leaves it there, TELEPORTE puts it there at once, and CORROMPER keeps it in place and slides its blocks sideways, like a broken video. A burst is a series of actions, and each action draws a new group of pieces. A chaos knob sets the interval between actions, the share of pieces and the size of the jump. Objects can be marked on the capture, such as a person, the trunk or the car, and then the glitch breaks them whole instead of cutting cubes.

I judged the glitch on a page of its own, `?lab=glitch`, which shows only the glitch on a fixed framing and fires bursts through the same CCs the show uses. The frame in this section comes from it.

<figure><img src="/work/interakt/inline/glitch.jpg" alt="The DESLOCAR glitch on the capture: strips of the image displaced and smeared sideways, the two people still readable" width="1220" height="782" loading="lazy" /></figure>

## Other effects

- **Grid**: a floor grid in the world's own scale, which fades in and out instead of switching.
- **Transformation lines**: from one to eight lines cross the capture in a set direction, with a coloured edge, ripple, grain and dust, and a chaos knob that bends their order.
- **World expansion**: a front that spreads over the capture with a soft edge, holds for a set time and throws dust.
- **Camera filter**: a lens flare built from the diffraction of a seven-blade iris, with a burned core and faint iris ghosts, plus chromatic aberration. Three CCs drive its strength.

<figure><img src="/work/interakt/inline/grid.jpg" alt="The grid over the floor of the capture" width="1220" height="852" loading="lazy" /></figure>

## Camera

The camera has eight live styles with an aim that wanders, and it does not stop when a new framing arrives. On top of that I record movements: I frame the capture in the viewport, save the point, and the app travels between the points in bars of the Live tempo. The SOPRU set carries seventeen framings of the capture. A movement can be tested without Ableton, with a button that runs it in eight seconds.

<figure><img src="/work/interakt/inline/camera-1.jpg" alt="One framing of the camera movement, close on the two people" width="1220" height="852" loading="lazy" /></figure>

## Under the hood

- **Input**: Web MIDI from Ableton through a virtual port (loopMIDI on Windows, IAC on macOS), the computer keyboard, and a learn mode for physical knobs, with pickup so a fader does not make the value jump.
- **Show control**: a set saves the whole state, can be exported and reopened, and a protection mode blocks scene changes while the show is armed. Blackout and modulation bypass are one key each.
- **Tempo**: a small bridge sends the Live clock to the lighting software over OS2L.

## Status

- **Stage**: in development; the repository is private and there is no public release
- **Runs on**: Windows, Edge or Chrome with WebGL 2
- **Stack**: TypeScript, three.js, Spark, Web MIDI
