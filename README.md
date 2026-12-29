# Alchemist's Apprentice

A code-breaking puzzle about mixing potions. Work out the hidden row of potions, where each one is a mix of two ingredients.

**[Play it here](https://broskoy.github.io/alchemists-apprentice/)**

## How it works

After each guess, every slot shows one of four results:

| Result | Meaning |
|---|---|
| ✓ | Correct potion in the correct slot |
| ↔ | The potion is in the code, but in another slot |
| ½ | One of the two ingredients is right |
| ✕ | Neither ingredient is in this slot |

- Codes are 3 to 10 potions long, drawn from 10 ingredients and 55 possible potions.
- Solving a size earns a silver medal, or gold if you use no more guesses than it has slots.
- Solved codes add their potions to the potion book.
- Self potions and the wrong slot hint can each be turned off for a different challenge.

## Running it

The whole game is `index.html`, with no build step or dependencies. Open it in a browser. Progress is saved in the browser's local storage.

Inspired by a minigame in PvZ2 Gardendless.
