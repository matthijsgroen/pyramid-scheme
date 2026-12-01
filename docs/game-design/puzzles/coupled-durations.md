# Coupled Durations (the meeting hour)

Concept doc for the proposed expert family in `PUZZLE_FAMILIES.md` §4.35. Two or more travellers walk legs of
known length; where their roads touch, they are there at the same moment. Work out every clock time.

> **Probed, not built.** A generator, a technique solver and a brute-force oracle exist in
> `src/mods/puzzle/game/probes/coupledDurations.ts`; there is no UI, no registration and no seed list. Every
> number below comes from `yarn tsx scripts/probeFamilies.ts durations 200` (seeds 1 to 200 per row).

## 1. Rules

- A board is a small map of **stops** joined by **legs**. Every leg belongs to one traveller, or to a stretch
  two travellers walk together.
- A leg shows its length in minutes, or two lengths of which one is true, or nothing.
- Some stops show a clock time. The player sets the time at every other stop.
- **A stop on two roads has one time.** That is the whole coupling, and the only reason the family is more
  than clock arithmetic (§4.5, dropped).
- A traveller's trip may show its span ("Ahmed was out 2h15").
- Every time lies in one daylight day (the probe uses 06:00 to 18:00), so no answer wraps the face.

## 2. The rung ladder

`DURATION_RUNGS`, cheapest first. Arithmetic always crosses the hour where the numbers make it; the probe counts
that separately (§4) rather than calling it a rung.

| rung       | the move                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `forward`  | a known time plus a leg gives the next stop                                                    |
| `backward` | a known time minus a leg gives the stop before                                                 |
| `gap`      | two known times bracket a leg, so its length is their difference (or picks one of two lengths) |
| `meet`     | a time that reached a shared stop along one traveller's road leaves it along the other's       |
| `total`    | a printed span less the known legs gives the last leg, or the far end of the trip              |
| `split`    | a leg is one of two lengths: carry both, one breaks the board, the other is the length         |

`meet` is a `forward` or `backward` step whose source is a shared stop whose time was set by a different
traveller. Walking on along a stretch the two share is plain `forward`, as in §4.35's own example: Lisa's
arrival is `forward`, handing it to Ahmed is `meet`, the shared tail is `forward` again.

**`boundary` is not a rung here.** §4.35 lists it between `total` and `split` without saying what it asks.
The probe reads it as the hour crossing, which is arithmetic inside the other rungs, and counts it per board.

## 3. Generation

1. Draw two (or three) roads to one meeting stop, 1 to 3 legs each, lengths 15 to 75 minutes on the tier's
   `minuteStep`. Half the boards then walk on **together** (a shared tail), half **cross** (each goes on alone).
2. Read every time off the drawn schedule; print some trips' spans (`totalChance`) and offer some legs as one
   of two lengths (`eitherChance`, the decoy one or two steps off).
3. Blank stops in random order, then legs, while the capped ladder still finishes unaided.
4. Optionally refuse a board whose solve does not use a required rung (`requires`) and draw again.

The oracle (`countTimetables`) does not use the ladder: for every pick of the two-length legs it solves the
clue equations as a linear system and counts consistent, fully determined picks inside the day.

## 4. Measured

200 boards per row, `minuteStep` 15 unless stated. Every board in every row was unique by the oracle.

| setting                                    | draws | blank times     | steps            | hour crossings  | rung use (boards / uses)                                                                   |
| ------------------------------------------ | ----: | --------------- | ---------------- | --------------- | ------------------------------------------------------------------------------------------ |
| cap `backward` (no meeting allowed)        |   200 | 2–10 (mean 5.7) | 2–10 (mean 5.7)  | 1–8 (mean 4.3)  | forward 200/580, backward 180/564                                                          |
| cap `meet`                                 |   200 | 3–10 (mean 6.3) | 3–10 (mean 6.3)  | 1–8 (mean 4.7)  | forward 168/451, backward 178/511, **meet 178/296**                                        |
| cap `meet`, meet required                  |   226 | 3–10 (mean 6.3) | 3–10 (mean 6.3)  | 1–8 (mean 4.7)  | forward 164/461, backward 174/476, **meet 200/332**                                        |
| cap `total`, half the spans printed        |   200 | 3–10 (mean 6.3) | 3–10 (mean 6.7)  | 0–8 (mean 3.9)  | gap 70/70, meet 164/243, total 151/207                                                     |
| cap `split`, spans + 40% two-length legs   |   200 | 2–10 (mean 5.4) | 2–13 (mean 7.3)  | 0–7 (mean 3.3)  | gap 158/202, meet 143/189, total 151/207, split 129/170                                    |
| 3 travellers, 5 min, meet + split required |   307 | 4–13 (mean 8.1) | 6–19 (mean 12.0) | 1–10 (mean 5.1) | forward 187/504, backward 179/409, gap 195/390, meet 200/498, total 175/292, split 200/315 |

What it says:

- **Uniqueness is free.** The clues are equations, the ladder is sound, and the oracle agreed on all 1,200
  boards. There is no search problem.
- **`meet` appears on its own in 89% of boards** (178/200). The other 11% collapse into two single chains, the
  failure §4.35 names; the `requires: ["meet"]` gate removes them at 13% extra draws (226 for 200).
- **Without `meet` the generator keeps the shared stop's time printed**: the cap-`backward` row blanks 0.6
  fewer times a board. So the meeting is what lets a time go blank, which is the family's point.
- **`gap` only exists next to spans or two-length legs.** On a plain board a blank leg between two known
  times is never asked, so `gap` never fires below cap `total`.
- **`split` is common once two-length legs are offered** (129/200 boards at 40%), and gates cheaply (307 draws
  for 200 boards with both `meet` and `split` required on the three-traveller board).
- **Boards are short:** about six steps at expert, twelve at the three-traveller board. Every step is one
  addition or subtraction across the hour about two times in three.

## 5. Proposed expert size

| knob          | expert                        |
| ------------- | ----------------------------- |
| `minuteStep`  | 15                            |
| travellers    | 2, joined or crossing         |
| legs          | 1–3 to the meeting, 1–2 after |
| spans printed | half the trips                |
| two lengths   | none                          |
| cap           | `total`                       |
| requires      | `meet`                        |

That is about six blank stops, six steps and four hour crossings: a minute or two of clock arithmetic, inside
the solve-time budget. Master moves to five minutes and two-length legs (`split`); wizard adds a third
traveller, which the last row shows still generates.

## 6. Risks

- **The answer is six clocks.** Six blank stops is six dials to set, which may be more input than reasoning at
  `ClockFace`'s size. A board might want fewer, longer legs instead.
- **Noon on a twelve-hour face.** The day window crosses 12:00, which the face reads as 12 then 1. §4.35 rules
  out a wrap; whether 12:30 → 1:15 counts as one is a design call (see open questions).
- **`gap` is a rung only in company.** Without spans or two-length legs the ladder is five rungs, not six.
- **Overlap with attribute matching (§4.34)** is not probed here.

## 7. Verdict

**Buildable as-is.** Generation is cheap and always unique, `meet` turns up by itself in nine boards out of
ten, and the one refusal §4.35 asks for (a board with no meeting) costs 13% extra draws.

## 8. Open questions

- What does `boundary` mean as a rung? The probe treats the hour crossing as arithmetic, not a rung.
- Should times stay before noon at expert so the face never passes 12?
