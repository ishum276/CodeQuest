// Draws the same ancient glyph family as src/lib/glyphs.jsx, but with PixiJS Graphics
// (centered at the origin) so tomb exteriors carry their glyph on the canvas. Keep the
// index→shape mapping in sync with glyphs.jsx.

export function glyphIndexForKey(key) {
  let h = 0
  for (let i = 0; i < (key ?? 'x').length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  return h % 8
}

// g: Pixi Graphics, R: radius, color: number, width: stroke width
export function drawGlyph(g, index, R, color, width = Math.max(1.5, R * 0.06)) {
  const stroke = { color, width, alpha: 1 }
  const dot = (x, y, r) => g.circle(x, y, r).fill({ color })

  switch (index % 8) {
    case 0: // concentric rings + cross
      g.circle(0, 0, R * 0.78).circle(0, 0, R * 0.46)
      g.moveTo(0, -R * 0.9).lineTo(0, R * 0.9).moveTo(-R * 0.9, 0).lineTo(R * 0.9, 0).stroke(stroke)
      break
    case 1: // triangle in circle + dot
      g.circle(0, 0, R * 0.82)
      g.poly([0, -R * 0.7, R * 0.68, R * 0.5, -R * 0.68, R * 0.5], true).stroke(stroke)
      dot(0, R * 0.1, R * 0.12)
      break
    case 2: { // hexagon + center dot + spokes
      const pts = []
      for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i - Math.PI / 2; pts.push(Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82) }
      g.poly(pts, true)
      g.moveTo(0, 0).lineTo(0, -R * 0.82).moveTo(0, 0).lineTo(R * 0.7, R * 0.45).moveTo(0, 0).lineTo(-R * 0.7, R * 0.45).stroke(stroke)
      dot(0, 0, R * 0.14)
      break
    }
    case 3: // square + diamond
      g.rect(-R * 0.6, -R * 0.6, R * 1.2, R * 1.2)
      g.poly([0, -R * 0.82, R * 0.82, 0, 0, R * 0.82, -R * 0.82, 0], true).stroke(stroke)
      break
    case 4: // vesica (two circles + line)
      g.circle(-R * 0.24, 0, R * 0.62).circle(R * 0.24, 0, R * 0.62)
      g.moveTo(0, -R * 0.62).lineTo(0, R * 0.62).stroke(stroke)
      break
    case 5: { // sun spokes
      g.circle(0, 0, R * 0.3)
      for (let i = 0; i < 8; i++) { const a = (Math.PI / 4) * i; g.moveTo(Math.cos(a) * R * 0.36, Math.sin(a) * R * 0.36).lineTo(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88) }
      g.stroke(stroke)
      break
    }
    case 6: // chevrons + dot
      g.moveTo(-R * 0.62, -R * 0.3).lineTo(0, R * 0.24).lineTo(R * 0.62, -R * 0.3)
      g.moveTo(-R * 0.62, R * 0.1).lineTo(0, R * 0.64).lineTo(R * 0.62, R * 0.1).stroke(stroke)
      dot(0, -R * 0.56, R * 0.1)
      break
    case 7: // eye lens + pupil
      g.moveTo(-R * 0.85, 0)
        .quadraticCurveTo(0, -R * 0.6, R * 0.85, 0)
        .quadraticCurveTo(0, R * 0.6, -R * 0.85, 0)
        .stroke(stroke)
      dot(0, 0, R * 0.22)
      break
  }
}
