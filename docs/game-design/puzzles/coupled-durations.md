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
- Every time lies in one daylight day, 06:00 to 18:00. **Times may pass 12 o'clock**: the face reads 12 and then
  1, and the day has no second 1:15, so nothing is ambiguous.

## 2. The rung ladder

`DURATION_RUNGS`, cheapest first.

| rung       | the move                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `forward`  | a known time plus a leg gives the next stop                                                    |
| `backward` | a known time minus a leg gives the stop before                                                 |
| `gap`      | two known times bracket a leg, so its length is their difference (or picks one of two lengths) |
| `meet`     | a time that reached a shared stop along one traveller's road leaves it along the other's       |
| `total`    | a printed span less the known legs gives the last leg, or the far end of the trip              |
| `boundary` | counting across the hour: 10:45 + 30 min = 11:15                                               |
| `split`    | a leg is one of two lengths: carry both, one breaks the board, the other is the length         |

`meet` is a `forward` or `backward` step whose source is a shared stop whose time was set by a different
traveller. Walking on along a stretch the two share is plain `forward`, as in §4.35's own example.

**`boundary` rides on another rung.** Any carry, gap or span whose sum or difference crosses the hour is also a
`boundary` step, and a board capped below `boundary` may not take one (its time stays printed). The solver
records the step under its own rung and adds `boundary` (`rungsUsed`).

## 3. Generation

1. Draw two (or three) roads to one meeting stop, 1 to 3 legs each, lengths 15 to 75 minutes on the tier's
   `minuteStep`. Half the boards then walk on **together** (a shared tail), half **cross** (each goes on alone).
2. Read every time off the drawn schedule; print some trips' spans (`totalChance`) and offer some legs as one
   of two lengths (`eitherChance`, the decoy one or two steps off).
3. Blank stops in random order, then legs, while the capped ladder still finishes unaided.
4. Refuse a board whose solve does not use every required rung (`requires`) and draw again; `beforeNoon` refuses
   a schedule past 12:00.

The oracle (`countTimetables`) does not use the ladder: for every pick of the two-length legs it solves the
clue equations as a linear system and counts consistent, fully determined picks inside the day.

## 4. Measured

200 boards per row, two travellers on quarter hours unless stated. Every board in every row was unique by the
oracle. "Past noon" counts boards with a time after 12:00; "across noon" counts steps per board that go from one
side of 12:00 to the other.

| setting                                              | draws | blank times     | steps            | past noon | across noon | rung use (boards / uses)                                                   |
| ---------------------------------------------------- | ----: | --------------- | ---------------- | --------: | ----------- | -------------------------------------------------------------------------- |
| cap `total`, no `boundary`                           |   200 | 0–5 (median 2)  | 0–5 (median 2)   |        52 | mean 0.0    | meet 27/28, total 39/42                                                    |
| cap `meet`, no `boundary`, meet required             |  1203 | 2–5 (median 3)  | 2–5 (median 3)   |        20 | mean 0.0    | meet 200/207                                                               |
| **expert**: cap `boundary`, meet + boundary required |   245 | 3–10 (median 6) | 3–11 (median 7)  |        51 | mean 0.3    | gap 64/64, meet 200/294, total 145/189, **boundary 200/1031**              |
| expert, before noon only                             |   335 | 3–10 (median 6) | 3–10 (median 7)  |         0 | 0           | gap 71/71, meet 200/294, total 149/200, boundary 200/940                   |
| cap `split`, spans + 40% two-length legs             |   200 | 2–10 (median 5) | 2–13 (median 7)  |        52 | mean 0.2    | gap 158/202, meet 143/189, total 151/207, boundary 200/1000, split 129/170 |
| 3 travellers, 5 min, meet + split required           |   307 | 4–13 (median 8) | 6–19 (median 12) |        80 | mean 0.4    | gap 195/390, meet 200/498, total 175/292, boundary 200/1502, split 200/315 |

What it says:

- **Uniqueness is free.** The clues are equations, the ladder is sound, and the oracle agreed on all 1,200
  boards.
- **`boundary` is everywhere once allowed.** On quarter hours every board uses it, about five times. Requiring it
  at expert costs nothing beyond what `meet` already costs (245 draws for 200).
- **Without `boundary` the family nearly vanishes.** Capped below it, a board can blank only the times reachable
  without crossing an hour: 1.6 blank stops on average, and `meet` survives on 27 of 200 boards. Requiring `meet`
  there takes six draws a board. So on quarter hours the hour crossing is not a separate tier, it is the
  arithmetic; a tier below `boundary` would need whole or half hours.
- **Passing 12 o'clock changes little.** A quarter of boards (51/200) pass noon, and a solve crosses noon 0.3
  times on average (never more than twice). Refusing noon costs 37% more draws (335 against 245) and blanks the
  same number of stops (6.0 against 6.4). Allowing it is the cheaper choice.
- **`meet` stays required.** Unprompted it shows on about nine boards in ten; the gate refuses the rest.
- **`gap` only exists next to spans or two-length legs**, and **`split`** turns up as soon as two-length legs are
  offered.

## 5. Proposed expert size

| knob          | expert                        |
| ------------- | ----------------------------- |
| `minuteStep`  | 15                            |
| travellers    | 2, joined or crossing         |
| legs          | 1–3 to the meeting, 1–2 after |
| spans printed | half the trips                |
| two lengths   | none                          |
| times         | 06:00–18:00, noon allowed     |
| cap           | `boundary`                    |
| requires      | `meet`, `boundary`            |

About six blank stops and seven steps, five of them across an hour. Master moves to five minutes and two-length
legs (`split`); wizard adds a third traveller, which the last row shows still generates.

## 6. Risks

- **The answer is six clocks.** Six blank stops is six dials to set, which may be more input than reasoning at
  `ClockFace`'s size.
- **The ladder's bottom is empty at expert.** Below `boundary` a quarter-hour board barely exists, so the first
  four rungs are only taught where the arithmetic crosses the hour too. Fine for an expert debut; a starter or
  junior version would need whole hours.
- **Overlap with attribute matching (§4.34)** is not probed here.

## 7. Verdict

**Buildable as-is.** Generation is cheap and always unique; `meet` and `boundary` together cost 1.2 draws a board;
passing noon is allowed and changes little.

## 8. Resolved

- `boundary` is a rung (counting across the hour), required at least once at expert.
- Times may pass 12 o'clock at expert.
