# Vendored files

These files are copied byte for byte out of Happy Squid's own source, where they
are maintained, so this plugin spells a figure and counts a day exactly as the
browser extension and the phone apps do:

| file | what it is |
| ---- | ---------- |
| `day-key.ts` | the day a note names, as a date string rather than an instant |
| `logical-day.ts` | which Happy Squid day a moment belongs to; a day starts at the reset time, 4 AM by default |
| `calendar.ts` | the clock `logical-day.ts` reads dates through |
| `format.ts` | how a task figure and a spendable budget are spelled |
| `hour12.ts` | how a time of day is spelled |

None of them imports anything outside this folder, which is what makes carrying
them over possible.
Edit them in Happy Squid rather than here; this copy is regenerated.
