---
key: dsa.two-sum
sin: lust
difficulty: beginner
tone: romantic / nervous
---

## ACT 1 — The Date
First date, and it's going well. You want to order two things to share that come to
exactly the right amount — generous enough to look confident, not so much it gets
awkward. You've got a number in your head you want to hit exactly. The menu is long.
Somewhere on it are two items whose prices sum to precisely that number. You want to
find them smoothly, before the waiter comes back and the moment cools.

## ACT 2 — The Fumble
You scan and pair in your head. The sharing platter with the dessert? Over. The
bruschetta with the wine? Under. You're comparing every item with every other item
while trying to hold eye contact and not look like you're doing math on a date. The
waiter is approaching. You've checked a dozen pairs and landed on nothing. (O(n²),
and the pressure of being watched makes it worse.)

## ACT 3 — The Click
Breathe. You know the number you want to hit. So for anything you're looking at, the
partner has to be exactly that number minus this item. The platter is one price — you
just need the one item that completes it, nothing else. You read the menu once,
quietly remembering each price, asking one question per line: is there something that's
exactly the difference? The moment you find it, its partner is already in your memory.
You order. Smooth.

## LOOT CARD
Lust is the pull toward the one thing that completes you — and that is literally Two
Sum. You don't compare everything to everything; for each item you know the exact
complement that finishes the pair: target minus current. Remember what you've seen and
the match appears in one pass. O(n), not O(n²). The desire for completion, turned into
an algorithm.

## CODE TRANSLATION
function orderForTwo(prices, target) {
  const seen = new Map();                  // items you've read
  for (let i = 0; i < prices.length; i++) {
    const complete = target - prices[i];   // the price that completes the pair
    if (seen.has(complete)) return [seen.get(complete), i];
    seen.set(prices[i], i);                // remember this item
  }
}
