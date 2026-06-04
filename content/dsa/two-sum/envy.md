---
key: dsa.two-sum
sin: envy
difficulty: beginner
tone: modern / relatable
---

## ACT 1 — The New iPhone
Your friend just walked in with the newest iPhone and the envy is eating you alive.
Then you spot it: an Apple exchange offer. Trade in your old phone, add some cash on
top, and walk out with a new model. Your old phone has a fixed trade-in value. You
want the deal where your trade-in PLUS the right top-up amount sums to exactly the
price of a model you can get. Somewhere in the lineup is the pair that works.

## ACT 2 — The Comparison Trap
Envy makes you compare everything to everything. This model with that top-up? Over
budget. That model with this trade-in? Doesn't line up. You're cross-referencing every
model against every cash amount you could scrape together, refreshing the page,
spiraling. The offer expires at midnight and you're still pairing options like a maniac.
(O(n²), and envy keeps you comparing forever.)

## ACT 3 — The Click
You stop refreshing. You know exactly what you can pay in total. So for any model, the
trade-in value you'd need is just that total minus the model's price — one exact number,
not a search. You go through the lineup ONCE, remembering each price, asking one question
per model: does my trade-in plus a known top-up hit this exactly? The instant the numbers
line up, you've already found the match. New phone secured.

## LOOT CARD
Envy is the act of comparing everyone to everyone — which is exactly the brute force.
The escape is realizing you only need ONE complement: target minus current. Remember what
you've seen and the match appears in a single pass. O(n), not O(n²). Stop comparing
everything to everything; know the one number you're missing and watch for it.

## CODE TRANSLATION
function findExchange(values, budget) {
  const seen = new Map();                 // options already considered
  for (let i = 0; i < values.length; i++) {
    const needed = budget - values[i];    // the exact partner value
    if (seen.has(needed)) return [seen.get(needed), i];
    seen.set(values[i], i);               // remember this option
  }
}
