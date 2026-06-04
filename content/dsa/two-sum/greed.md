---
key: dsa.two-sum
sin: greed
difficulty: beginner
tone: fantasy / rpg
---

## ACT 1 — The Royal Treasury
You've been granted a rare honor: pick from the royal treasury's legendary swords.
But your character's strength and dexterity are low — your total power budget is
exactly 25. A sword you can wield must be paired with one other so their power
values sum to exactly 25. The vault is full of blades you covet. Greed says take
the biggest; the rule says find the exact pair you can actually carry.

## ACT 2 — The Hoarder's Trap
You start grabbing and comparing. This 18 with that 9? That's 27, too heavy, you'd
collapse. The 12 with the 11? 23, you'd waste power. You lift blade after blade,
testing every one against every other, drunk on wanting them all. The vault keeper
clears his throat. You've tried thirty pairings and your arms are shaking. (O(n²),
and greed makes you slower.)

## ACT 3 — The Mirror
You force yourself to stop. Your power is 25. So for any sword you pick up, the only
partner that works is exactly 25 minus that sword's power. Lift an 18? You need an
exact 7, nothing else. You stop testing pairs and start remembering values as you
walk the racks, asking one question per blade: have I already passed a sword worth
exactly the difference? One walk down the vault. Two blades. Exactly 25.

## LOOT CARD
Greed wants every combination; the answer needs only one complement. Two Sum is the
discipline of knowing that target minus current is the single value worth looking
for — everything else is noise. Remember what you've seen in a hash map and the pair
reveals itself in one pass. O(n), not O(n²). The senior doesn't test every pairing;
they know exactly what's missing and watch for it.

## CODE TRANSLATION
function pickSwords(power, budget) {
  const seen = new Map();                 // swords already inspected
  for (let i = 0; i < power.length; i++) {
    const needed = budget - power[i];     // the exact partner power
    if (seen.has(needed)) return [seen.get(needed), i];
    seen.set(power[i], i);                // remember this blade
  }
}
