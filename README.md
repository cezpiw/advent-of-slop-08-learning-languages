# GenSpeak 2000: Gen Z and Gen Alpha for grown-ups

Day 8 of [Advent of AI Slop](https://advent-of-slop.quesma.com): "Learning languages". The language here is the one
your grandkids speak: rizz, no cap, skibidi, 6-7 and the 💀 emoji. It is taught by a made-up website from the year
2000, with dial-up, a hit counter, a web ring and a talking floppy disk.

- **Lessons**: 51 words, memes and emoji, each with what it means, a sentence the youth would say, how Grandpa would
  say it, and a Thanksgiving Safety Rating™. "Hear it!" reads them aloud with the browser's own voice.
- **Translator**, both ways: grown-up to youth ("Great job!" becomes "you ate"), and a teen's text message turned
  into a polite letter.
- **Pop Quiz**: ten questions, a rank from "Certified Unc" to "Goated Sigma Grandparent", and a diploma to print.
- **Guestbook**, kept in the browser only, and Professor Floppy with tips.
- **Sound** is off until asked for: the modem noise, chimes and buzzers are made with WebAudio.

`src/data.ts` has all the words, translation rules and tips; `src/main.ts` the page; `src/sound.ts` the sounds.
`#lessons,nosplash` in the address skips the dial-up window.

## Sources

- No external data, pictures or sounds. Everything is drawn with CSS and inline SVG, and the sounds are synthesized.
- The words and their meanings are written from how they were used online up to 2026. The website, its company, its
  mascot and its guestbook entries are made up.

## How it was made

- Model: Claude Opus 5.5 (`claude-opus-5-5`).
- Agent: Claude Code, working in the repository and checking its own screenshots and a scripted click-through in
  headless Chrome.
- Tokens: roughly 150,000 (an estimate; this session did not report an exact total).

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```
