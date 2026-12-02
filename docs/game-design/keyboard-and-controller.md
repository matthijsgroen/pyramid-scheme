# Keyboard and controller

Touch leads; every key does what a tap does, through the same code.

## Actions, not keys

Core knows actions, not keys: move, confirm, back, undo, alt, prev/next, hint, menu, erase, veer, value(n).
Keys are bound by physical position (`event.code`, so ZQSD on AZERTY), pad buttons by position in the standard
mapping. Held: the keyboard uses the OS repeat, the pad counts polls (first repeat after 24, then every 8).

## Layers and focus

A stack of input layers (dialog > encounter > map > camp): the top layer gets every action; an editable field keeps
its own keys. Menus use DOM focus with spatial navigation; the map has no cursor (the explorer is it); boards have a
cursor (`useGridCursor`/`useFocusBoard`) in the family's own mod, so core names no family.

## How it shows

`data-input` on `<html>` (`touch`/`keys`/`pad`): rings, cursors, key glyphs and the per-family Controls block show
only for keys/pad. Buttons get the ember glow with corner brackets (`focus-brackets`); the board cursor is a lifted
cell (`board-cursor`). Pad glyphs follow the pad's brand (PlayStation recognised, else Xbox).

## Rulings

- Holding an arrow walks on after arrival, never steers mid-way.
- A direction with no arrow does nothing.
- Escape on the map asks first; the Back button does not.
- Rush hour grab→release is one move.
- Back never skips a conversation.
- Input cannot be turned off.

## Guards

- One ring arrow per direction (`ringArrows`).
- Every clickable is reachable by keys (betterer).
