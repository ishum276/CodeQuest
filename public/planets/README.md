# Keyed planet assets

Drop a planet's art here under its planetId. The engine resolves these by key —
no code changes needed. All files are optional; the galaxy renders procedural
placeholders until real art is present.

planets/<planetId>/
  galaxy-node.png     # how the planet looks on the galaxy map
  scene.webp          # the landing-scene backdrop
  ambient/*.png       # optional parallax/ambient sprite layers

Paths are referenced from each planet's content/<planetId>/planet.json "assets".
