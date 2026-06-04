---
key: dsa.two-sum
sin: pride
difficulty: beginner
tone: horror
---

## ACT 1 — The Horde
Night falls on the outpost. A horde of the dead is closing in. Your scanner shows
each zombie carries a numeric core. The outpost's ancient gate will only seal if
it's fed exactly one pair of cores that sum to the target value. Find the two,
destroy them, and the horde disperses. Miss, and it keeps summoning more.

## ACT 2 — The Panic
You start checking pairs. Core 3 with core 7? No. 3 with 9? No. By the time you've
checked one zombie against every other, ten more have spawned behind you. The horde
grows faster than you can compare. You're drowning in pairings, and the gate is
still open. (This is O(n²). The player FEELS why brute force fails.)

## ACT 3 — The Mirror
A survivor grabs your arm: "Stop checking everyone against everyone. You KNOW the
target — so for each zombie you already know the exact value its partner must have.
Remember every core you've seen. The instant a zombie's missing partner walks up,
you've already found it." You stop pairing. You start remembering. One pass. Two
cores light up. The gate slams shut.

## LOOT CARD
Two Sum isn't about finding a pair — it's about remembering complements. For each
number, its partner is target minus itself. Store what you've seen in a hash map
and every lookup is O(1). You traded O(n²) brute force for O(n) memory. Seniors
reach for a hash map the instant they hear "find two things that combine."

## CODE TRANSLATION
function sealGate(cores, target) {
  const seen = new Map();              // zombies you remember
  for (let i = 0; i < cores.length; i++) {
    const partner = target - cores[i]; // who completes this one
    if (seen.has(partner)) return [seen.get(partner), i];
    seen.set(cores[i], i);             // remember this zombie
  }
}
