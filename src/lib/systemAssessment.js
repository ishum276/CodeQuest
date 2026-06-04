// Generates the system's character assessment from the six attribute ranks (0-8).
// Branches evaluated in order; first match wins. Paragraphs are authored content.

const A = {
  arrived:
"You have only just arrived. The ruins are still reading you. Return when you have more answers than questions — or when the questions themselves have changed shape.",
  guessingMind:
"You move quickly but leave traces of uncertainty in your wake. Your Pattern Sight outpaces your Precision — you see the answer before you can articulate why. The Pair'Veth had a name for this stage: the Guessing Mind. It precedes the Knowing Mind. You are close.",
  endurance:
"The ruins have noted something unusual. You fall more than most. You also rise more than most. The Pair'Veth considered Endurance the truest measure — not because struggle is noble, but because the ones who return after failing are the only ones who eventually stop failing. You are becoming someone who does not stay down.",
  deepThorough:
"You are slow and thorough. The ruins respect this more than you might expect. Speed impresses visitors. Depth impresses the Pair'Veth. You are not optimizing for applause. Whether you know it or not, you are optimizing for mastery.",
  fastShallow:
"You move like someone who has somewhere to be. The ruins are not impressed by speed alone — they have seen fast wanderers leave empty. Your Depth lags behind your Swiftness. The Pair'Veth would say: you are solving. You are not yet understanding. The difference matters more than you currently believe.",
  breadth:
"You explore widely. Many sin-forms collected, many concepts touched. The Pair'Veth valued breadth — a truth understood from seven angles is a truth that cannot be forgotten. But breadth without depth is a map of a country you have never entered. Explore, but descend further into what you find.",
  surgical:
"Your solutions arrive clean. The ruins have logged fewer wrong attempts from you than from almost anyone who has reached this depth. The Pair'Veth called this quality Surgical Mind. It is rare. Do not mistake it for mastery — but do not dismiss it either. It means your understanding is genuine, not approximate.",
  interviews:
"Your attributes have reached a threshold the Pair'Veth marked in their records. In the world beyond these ruins, there are trials called interviews. The Pair'Veth knew of them. They built these tombs partly for this. You are ready. Whether you know it yet is a separate question.",
  deepestVaults:
"The ruins are watching you differently now. In 4,000 years, few wanderers have brought all six attributes to this level simultaneously. The Pair'Veth built the deepest vaults for people like you. The deeper tombs are beginning to stir.",
  fallback:
"The ruins are still reading you. Every seal you open teaches the system something new about how you think. Return when you have more to show. The Pair'Veth were patient people.",
}

export function assessmentFor(ranks) {
  const r = ranks
  const entries = Object.entries(r)
  const values = entries.map(([, v]) => v)
  const overall = values.reduce((a, b) => a + b, 0) / values.length
  const maxV = Math.max(...values)
  const minV = Math.min(...values)
  const dominant = entries.find(([, v]) => v === maxV)?.[0]
  const weakest  = entries.find(([, v]) => v === minV)?.[0]

  if (overall <= 1) return A.arrived
  if (dominant === 'patternSight' && weakest === 'precision') return A.guessingMind
  if (r.endurance === maxV) return A.endurance
  if (dominant === 'depth' && weakest === 'swiftness') return A.deepThorough
  if (dominant === 'swiftness' && weakest === 'depth') return A.fastShallow
  if (dominant === 'breadth') return A.breadth
  if (r.precision === maxV && overall >= 4) return A.surgical
  if (overall >= 6) return A.interviews
  if (minV >= 4) return A.deepestVaults
  return A.fallback
}
