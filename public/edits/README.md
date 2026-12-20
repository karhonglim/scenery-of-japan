# Before and after

1. Export two copies of the same photo at the same size (about 1600 px on the long side is plenty):
   one straight from the camera, one after editing. Save them here, for example
   `enoden-before.jpg` and `enoden-after.jpg`.
2. List them in `../edits.json`:

```json
[
  { "title": "Enoden at dusk, Kamakura", "before": "edits/enoden-before.jpg", "after": "edits/enoden-after.jpg" }
]
```

The "Before and after" section appears on the page as soon as the list has a pair in it.
