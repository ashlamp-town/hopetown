# Hope Town / 希望镇 — original OST (README-MUSIC)

Four background tracks for Hope Town. Shared motif: The Lamp of Hope. Encoded as stereo MPEG layer III ~192 kbps at **48 kHz** (ffprobe; earlier pack notes said 44.1 kHz).

## Tracks

| File | Use | Length | Loop |
| :--- | :--- | :--- | :--- |
| `bgm-title.mp3` | Title / login | ~68.6 s | Seamless loop |
| `bgm-town.mp3` | Town map | ~72.5 s | Seamless loop |
| `bgm-battle.mp3` | Battle | ~51.9 s | Seamless loop |
| `bgm-opening.mp3` | Six-act opening CG score | 29.0 s | One-shot fade-out (not a Bgm loop track) |

`lib/audio.js` `TRACKS` points title / town / battle at the three looping MP3s. Opening score is played only by `lib/hope-opening-cg.js` during the first-seen `#cg-overlay` film.
