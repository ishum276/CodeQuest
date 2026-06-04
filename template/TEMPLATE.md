---
key: CONCEPT_KEY_HERE          # e.g. dsa.two-sum  (must match an existing key in map.json)
sin: SIN_NAME_HERE             # one of: pride wrath gluttony greed lust sloth envy
difficulty: beginner           # beginner | intermediate | advanced | hard
tone: YOUR_TONE_HERE           # short description: e.g. "horror" or "comedic / everyday"
---

## ACT 1 — TITLE
Drop the player into a world where the problem exists naturally.
No DSA vocabulary. No algorithm names. Just a human situation with a clear goal.

The player must understand: what they want, what they have to work with, and what
counts as success. Set the world. Make it feel real. End with urgency approaching.

## ACT 2 — TITLE
Create pressure. Show the naive approach being tried — and visibly failing under load.

The player should FEEL why brute force doesn't scale. Make the O(n²) feel exhausting,
slow, humiliating, or physically painful in context. The failure should be concrete:
the horde keeps growing, the deadline passes, the combinations blur.

Don't name the algorithm. Don't use Big-O notation. Let the feeling do the work.

## ACT 3 — TITLE
The Mirror: an NPC, a realization, a log entry — something causes the player to
recognize the better approach THEMSELVES.

THE MIRROR MOMENT IS NON-NEGOTIABLE:
"You already know what the partner must be. So remember what you've seen."

The player should feel like they DISCOVERED it, not were told it. The concept name
arrives after the click, never before.

End with the solution working in the story world. The gate seals. The order is placed.
The problem is solved.

## LOOT CARD
The core insight, stated clearly and memorably. This is the actual product.

Write it so it stands alone — someone should be able to read just this card and
understand the concept. Include: what the insight is, why it works, and the senior
implication that a beginner wouldn't think to add.

Keep it under 6 sentences.

## CODE TRANSLATION
Rewrite the algorithm using the story's variable names and context.
NO markdown code fences — just raw code.
Add 1-line comments that echo the story's world (e.g. "// zombies you remember").

function storyContextName(inputName, targetName) {
  const seen = new Map();
  for (let i = 0; i < inputName.length; i++) {
    const partner = targetName - inputName[i];
    if (seen.has(partner)) return [seen.get(partner), i];
    seen.set(inputName[i], i);
  }
}
