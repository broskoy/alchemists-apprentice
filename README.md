# Alchemist's Apprentice

![Five potions on a wooden shelf under the game's title](images/preview.png)

A code-breaking puzzle about mixing potions. Work out the hidden row of potions, where each one is a mix of two ingredients.

**[Play it here](https://broskoy.github.io/alchemists-apprentice/)**

<p>
  <img src="images/menu.png" width="270" alt="The menu, with silver and gold medals on the sizes already solved">
  <img src="images/game.png" width="270" alt="A game with 5 slots after three guesses, with the result under each potion">
</p>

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
- Self potions and the wrong slot hint can each be turned off in Options for a different challenge.
- Options has a backup code for moving progress to another browser or device.

## Running it

Open `index.html` in a browser. There is no build step and nothing to install.

- `index.html`: the page, the guide and the pop-ups
- `style.css`: the look
- `script.js`: the rules, drawing, saving and backup codes

All the potions are drawn as SVG in code. To change an ingredient, edit its entry in `INGREDIENTS` at the top of `script.js`. Progress is saved in the browser's local storage.

Inspired by a minigame in PvZ2 Gardendless.
