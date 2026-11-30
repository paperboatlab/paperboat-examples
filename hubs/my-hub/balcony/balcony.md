---
id: n_myhub000006
created: 2026-11-27T08:00:00Z
author: me
kind: project
status: done
tags: [hobby, plants]
---

# Watering the balcony

Three pots on the balcony, watered one after another. The real pump comes later; for now [[watering.psf]] is the plan, written as a **Step flow** in Simplicial.

A Step flow is a list of things to do, in order, like a recipe: *Start*, say hello, *Repeat* three times (say which pot, *Wait* a moment), say "all watered", *Stop*. Each block passes control to the next along its wire. It runs on the **scratchpad**, the station Simplicial always has, so there is nothing to build or install.

Here is the flow itself, drawn in the note:

![[balcony/watering.psf]]

That is an **embed**: `![[balcony/watering.psf]]`, a link with a `!` in front. A link is a word in the sentence that opens the file in its app; an embed draws the file right here, read-only, with **Open in Simplicial** on its card. You can zoom and pan the drawing, but nothing runs in the note.

The three blocks that repeat for each pot sit in a frame called *Each pot*. Add `#` and a part's name to embed just that part, `![[balcony/watering.psf#Each pot]]`:

![[balcony/watering.psf#Each pot]]

The wires that leave the frame end in short stubs that name the block outside.

To run it, open it in Simplicial and press Run. You should see the Console say "watering the balcony", then "pot 1", "pot 2", "pot 3" and "all watered", and the run stop by itself.

**Try next.** In your copy, set the Repeat block's times to 4 for a fourth pot ([[todo]]).
