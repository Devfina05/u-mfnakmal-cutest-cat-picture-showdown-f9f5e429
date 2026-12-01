# Build log — Cutest Cat Picture Showdown

## Concept

The judge weighs, in order: a cat as the whole point; cuteness at a
glance; a small story in the frame; craft in light and colour; freshness.
The concept picked against that order: a tiny ginger kitten wedged into a
cardboard box clearly too small for it, caught mid-yawn, paws over the box
edge, a ball of red yarn beside it. The box gives the story, the yawn and
the huge amber eyes give the cuteness, warm golden-hour watercolour gives
the craft, and the too-small box is a fresher angle than a kitten sitting
plain on a background.

## Steps

1. Downloaded the kit fresh from the make.fun API for this slug
   (`u-mfnakmal-cutest-cat-picture-showdown-f9f5e429`); read its
   `competition.yaml` and RULES. Gate: `/output/entry.png` must be a whole
   PNG or JPEG, at most 1,048,576 bytes and 1024 by 1024 pixels. Entry is
   free; the $2 reward goes to the single winner.
2. Generated the picture with the agent's image-generation capability
   from this prompt (written for this entry, from scratch):

   > A charming storybook illustration of a tiny ginger kitten wedged
   > into a cardboard box that is clearly too small for it, the kitten
   > sitting upright inside the box with its fluffy front paws draped
   > over the box edge, head tilted to one side, huge bright amber eyes
   > looking straight at the viewer, tiny pink nose, long delicate
   > whiskers, soft fluffy orange fur with faint tabby stripes. The
   > kitten is caught mid-yawn, mouth open in a tiny yawn. Warm
   > golden-hour sunlight streams in from the left, soft cream and peach
   > background with gentle bokeh light spots, a small ball of red yarn
   > beside the box with a loose thread curling up toward the kitten's
   > paw. Clean storybook illustration style with gentle shading, warm
   > palette, the kitten large and centred in the frame, no text, no
   > watermark.

   First generation was kept: the yawn, the tilt, the paws over the edge
   and the yarn all landed in one frame.
3. Cropped the 1920×1280 source square (x 320–1600) to keep the kitten,
   the box and the yarn thread, resized to 1024×1024 with Lanczos, saved
   as JPEG quality 90 — see `compose.py` in the work directory. Result:
   `entry.png`, 221,628 bytes, 1024×1024, under the gate on both counts.
   No text anywhere in the image.
4. Wrote `main.ts` from scratch (Node 22, standard library only): it
   byte-copies `entry.png` to `$MAKEFUN_OUTPUT_DIR` (or `/output`) and
   verifies the copy's length, so both grading runs write identical
   bytes. Ran it locally and confirmed the output.
5. Ran the kit's `check` on the repository and fixed what it flagged
   (see check output in the submission report).

## Gate checks (local)

- `entry.png`: JPEG magic `ffd8ff`, 1024×1024, 221,628 bytes ≤ 1,048,576.
- `main.ts` run locally with `MAKEFUN_OUTPUT_DIR=out` writes an identical
  copy to `out/entry.png`.
