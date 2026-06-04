---
key: dsa.two-sum
sin: wrath
difficulty: beginner
tone: emotional / corporate
---

## ACT 1 — The Mandate
You manage a team. The email comes down from above: cut exactly 70k from payroll.
Not approximately — exactly. The system will only accept a cut that lands on the
number precisely. You open the salary sheet. Somewhere in this list are two people
whose salaries add up to exactly 70k. You have to find them.

## ACT 2 — The Spreadsheet Spiral
You start pairing names. Aarav at 45k with Meera at 30k? That's 75k, over. Aarav
with Rohan? Too low. You drag down the list pairing everyone with everyone. Two
hundred employees. The combinations blur. HR needs the names by morning and you're
still cross-referencing rows. (O(n²) — and it feels as miserable as it is.)

## ACT 3 — The Realization
You stop. You think. For ANY employee, you already know the target — so you know
exactly what the other salary must be. Someone earns 45k? Their pair must earn 25k.
You don't need everyone against everyone. You just remember every salary you've
seen, and ask one question per person: have I already seen someone earning exactly
the difference? One pass down the list. Two names. Exactly 70k.

## LOOT CARD
The cost of Two Sum done wrong isn't just slow — it's exhausting and it scales
horribly. The shift is realizing you don't search for pairs, you search for one
missing complement. target minus current = the exact thing you're looking for.
Remember what you've seen and each check is instant. O(n²) pairing collapses to
O(n) remembering. The same trick that finds two salaries finds two of anything.

## CODE TRANSLATION
function findCut(salaries, target) {
  const seen = new Map();                // employees already reviewed
  for (let i = 0; i < salaries.length; i++) {
    const needed = target - salaries[i]; // the exact partner salary
    if (seen.has(needed)) return [seen.get(needed), i];
    seen.set(salaries[i], i);            // remember this one
  }
}
