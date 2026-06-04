---
key: dsa.two-sum
sin: gluttony
difficulty: beginner
tone: comedic / everyday
---

## ACT 1 — The Budget
You've been good all week. Tonight you're allowing yourself a treat — but you've
got exactly 1000 calories to spend and you want to spend all of them, no waste, no
guilt. The menu is huge. Somewhere on it are two dishes that add up to exactly 1000.
Find them and you feast like a king without breaking the deal you made with yourself.

## ACT 2 — The Menu Spiral
You start pairing. Loaded fries (550) with the milkshake (500)? That's 1050, over.
Fries with the brownie? Burger with the wings? You're cross-referencing every dish
against every other dish. The waiter circles back twice. Your stomach growls. Forty
items on the menu and you're checking pairs like a madman. (O(n²), and the hunger
makes the slowness physical.)

## ACT 3 — The Click
You put the menu down. Obvious. You know the budget is 1000. So for any dish you're
looking at, the partner HAS to be 1000 minus that dish. The fries are 550 — you don't
need to scan everything, you just need to know: is there anything that's exactly 450?
You read the menu once, remembering each price as you go, asking one question per dish.
The moment you hit the 450 item, the fries are already in your memory. Order placed.

## LOOT CARD
Two Sum, every single time, comes down to one move: stop hunting for pairs, start
hunting for the one missing complement. target minus current tells you exactly what
you need. Remember everything you've seen in a hash map and the answer appears in a
single pass — O(n), not O(n²). Calories, salaries, or zombie cores, the trick is
identical: you already know what the partner must be, so just remember what you've met.

## CODE TRANSLATION
function pickMeal(calories, budget) {
  const seen = new Map();                    // dishes you've read so far
  for (let i = 0; i < calories.length; i++) {
    const remaining = budget - calories[i];  // exact calories the partner needs
    if (seen.has(remaining)) return [seen.get(remaining), i];
    seen.set(calories[i], i);                // remember this dish
  }
}
