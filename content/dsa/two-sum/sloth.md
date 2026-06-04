---
key: dsa.two-sum
sin: sloth
difficulty: beginner
tone: lazy / student
---

## ACT 1 — The Bare Minimum
You're a college student and you just want to graduate with the least effort humanly
possible. To pass, you need to register for subjects whose credit values sum to exactly
the number required to clear your degree. The catalog is enormous. Somewhere in it are
two subjects whose credits add up to exactly what you need — ideally the two easiest
ones. Find them and you're done. Forever.

## ACT 2 — The Effort You're Avoiding
You start pairing subjects. This 4-credit with that 3-credit? Wrong total. This combo?
Also wrong. You're comparing every subject against every other subject, which is
ironically a LOT of work for someone whose entire goal is doing no work. The catalog
has a hundred entries. You're exhausted by your own thoroughness. (O(n²) — too much
effort, which offends your very nature.)

## ACT 3 — The Lazy Genius
You stop, because this is too much work. And in stopping, you see it. You KNOW the
total you need. So for any subject, the only partner that matters is exactly the total
minus that subject's credits. You don't check everything against everything — you just
remember each subject's credits as you scroll once, asking one lazy question per entry:
have I already seen one worth exactly the difference? One scroll. Two subjects. Done.
Sloth invented the optimal solution.

## LOOT CARD
Sloth is the purest teacher of Two Sum: brute force is too much work, so you find the
shortcut. You don't pair everything — you know target minus current is the only value
worth remembering, and you watch for it in a single pass. O(n), not O(n²). The best
engineers are productively lazy: they refuse to do n-squared work when one pass and a
little memory will do.

## CODE TRANSLATION
function pickSubjects(credits, needed) {
  const seen = new Map();                 // subjects already scrolled past
  for (let i = 0; i < credits.length; i++) {
    const rest = needed - credits[i];     // the exact credits the partner needs
    if (seen.has(rest)) return [seen.get(rest), i];
    seen.set(credits[i], i);              // remember this subject
  }
}
