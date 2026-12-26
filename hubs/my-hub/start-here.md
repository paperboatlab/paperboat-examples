---
id: n_myhub000001
created: 2026-11-24T09:00:00Z
author: me
kind: guide
tags: [guide]
---

# Start here

This is one student's hub: a folder where all their little projects live side by side. There are two homeworks, a guitar pedal they are tinkering with, a flow that "waters" the balcony, a to-do list and a journal. Nothing here belongs together, and that is the point: a hub is just your folder, and every Paperboat app can open it.

Malachite is the notebook you are reading now. The other apps open the same folder: Julix runs [Julia](https://en.wikipedia.org/wiki/Julia_(programming_language)) scripts, Simplicial runs flows of blocks, and Articula edits and simulates [Modelica](https://en.wikipedia.org/wiki/Modelica) models.

## Eleven steps, about twelve minutes

1. **Look around.** The tree on the left shows the hub's notes and the files they use. *All files* in the ⋯ menu at the top of the tree shows the rest too, the settings and environment files (`Project.toml`, `example.toml`…). You should see a banner at the top: this is an example, so it is read-only until you copy it.
2. **Link or embed.** `[[balcony]]` is a link: a word you click to open the note. `![[balcony/watering.psf]]`, with a `!`, is an embed: it draws the file inside the note. Open [[balcony]]: you should see the watering flow drawn, then just its *Each pot* frame (`#Each pot`).
3. **Run a card.** Open [[hw4]] and press Run on the `cooling.jl` card. You should see when the coffee is drinkable, and the card's pill turns to *cached*.
4. **See a plot.** In the same note, run the `plot.jl` card. You should see a figure: the coffee's temperature, Euler's dots against the exact curve.
5. **Read a [CSV](https://en.wikipedia.org/wiki/Comma-separated_values) with Python.** Open [[hw2]] and run `summary.py`. You should see r = -0.744: more sleep, less coffee.
6. **Share a variable.** Every app has the same File menu. In Julix, choose File › Open folder… (Ctrl Shift O) and pick this hub's folder, `my-hub`. Not sure where it is? In a terminal, `paperboat example list` shows the folder the examples are in; the hub is `hubs/my-hub` there. Click `pedal/knobs.jl` in the tree and press F5. Then, in Simplicial, choose File › Open file… (Ctrl O) and pick `pedal/tone.psf`: under Variables › From Julix you should see `drive` and `tone_hz`. The details are in [[pedal]].
7. **Run a flow.** In Simplicial, choose File › Open file… again and pick `balcony/watering.psf`. It opens on the scratchpad, the station Simplicial always has. Press Run. You should see the Console say each pot, then "all watered". See [[balcony]].
8. **Simulate a model.** Open the `pedal` folder in Articula (File › Open folder…), double-click ToneFilter, press Check, then Simulate. You should see `vout` follow `vin`, smaller and a little late.
9. **Make it yours.** Press *Copy to …* on the banner: you get your own copy that you can edit. In it, type in the table below, open the pedal's diagram and press Edit to add a box, and click the [[reading-list]] link: it names a note that doesn't exist yet, so Malachite creates it for you.
10. **See the whole hub.** Press Alt 3 for the Graph and choose *Tree*. Right-click *Start here* and choose *Set as root*. You should see Start here at the left, with lines that lead to the notes it links, and on to their files.
11. **Ask the guide.** Go back to a note with Alt 1, click in its text and press F1. You should see Malachite's guide in a window, at the part about notes. F1 or Esc closes it.

## What's where

| Project | Note | Apps | Status |
| --- | --- | --- | --- |
| Numerics homework 4 | [[hw4]] | Julia, Malachite | due Friday |
| Stats homework 2 | [[hw2]] | Python, Malachite | done |
| The fuzz pedal | [[pedal]] | Articula, Simplicial, Julix | tinkering |
| Watering the balcony | [[balcony]] | Simplicial | works |

The to-do list is a note of its own, [[todo]]: in your copy, tick a box there. Every `[[name]]` like these is a link to another note, and the note it points to lists this one under Backlinks, in the panel on the right.

The journal has a short note per day, for example [[2026-11-28]].
