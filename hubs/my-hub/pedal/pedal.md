---
id: n_myhub000005
created: 2026-11-26T21:10:00Z
author: me
kind: project
status: in progress
tags: [hobby, pedal]
---

# The fuzz pedal

A two-knob fuzz pedal from a kit: *drive* makes the guitar louder until it clips, *tone* takes the highs off. The tone knob is an RC low-pass filter, and before soldering in another capacitor it is worth knowing what it will do. Three apps help, each with one small file.

This is the signal chain, drawn as a quick diagram. It is a picture file, `diagrams/pedal-1.diagram.svg`, that Malachite can edit: in your copy, click it and press Edit to add a box.

![Signal chain](diagrams/pedal-1.diagram.svg)

## The filter, in Articula

[[ToneFilter.mo]] is a Modelica model: a few lines that say *what* the circuit is (one resistor, one capacitor, a 1 kHz test tone), not how to compute it. Open this `pedal` folder in Articula (File › Open folder…), double-click ToneFilter, press Check (it should be balanced: as many equations as unknowns), then Simulate. You should see `vout` follow `vin`, smaller and a little late: the filter only lets through about 0.59 of a 1 kHz tone.

Embedded, the model shows as a card: its name, its description and **Open in Articula**.

![[pedal/ToneFilter.mo]]

## The knobs, in Julix

[[knobs.jl]] turns the parts into numbers: the cut-off frequency $1 / (2 \pi R C)$, about 723 Hz, and a drive setting. Run it in Julix (F5). Julix shares the variables it ends with: Simplicial, open at the same time, lists them under Variables › From Julix, and any block's setting can take one by name.

## A quick look, in Simplicial

[[tone.psf]] is a flow on Simplicial's scratchpad: a Sine wave (the string) into an Integrator, drawn on two graphs. The Sine's amplitude and frequency aren't numbers but the names `gain` and `freq`: the flow's own variables, picked from the setting's list. The Integrator comes from the control toolkit: install it first with Run › Toolkits…. The run uses RK45, a solver that picks its own step size.

**Try next.** The kit's 22 nF sounds too dark. Set `C = 10e-9` in your copy of the model and simulate again: the cut-off rises to about 1.6 kHz, and `vout` grows to about 0.85 of `vin`: brighter.
