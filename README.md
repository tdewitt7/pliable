# pliable

A guided stretching and yoga session tool built for iPad, optimized for use during workouts. Voice-guided poses, ambient drone music, and a clean dark UI designed to be readable at arm's length.

---

## What it does

- **3-question onboarding** — focus area (hips, back, neck, hamstrings, full body, or calm), flexibility level, and session length (5–20 min)
- **Generated routine** — selects and sequences stretches from a 30-pose library, calibrated to your level and time budget
- **Voice guidance** — narrates each stretch cue automatically as it begins, with left/right side switching
- **Pose illustrations** — schematic line-art figures show body position for every stretch
- **Ambient music** — procedurally generated Am7 drone pad (no files, no external service) with auto-ducking during voice cues
- **Streak tracking** — counts daily sessions and streaks in browser localStorage

---

## Running it locally

The app is a single HTML file. Because it calls external APIs (Google TTS), it needs to be served from a real origin — Chrome blocks `fetch()` from `file://` pages.

**Serve from localhost:**

```bash
cd ~/Downloads   # or wherever pliable.html is
python3 -m http.server 8080
```

Then open `http://localhost:8080/pliable.html` in Chrome or Safari.

Leave the Terminal window open while you use it.

---

## Voice setup — Google Cloud TTS (recommended)

The default voice is your device's browser TTS. To use Google's **Journey-F** neural voice (significantly better):

### 1. Create a Google Cloud project
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (name it anything)
3. Link a billing account — required even for the free tier, but you won't be charged under normal use

### 2. Enable the API
APIs & Services → Library → search **"Cloud Text-to-Speech"** → Enable

### 3. Create an API key
APIs & Services → Credentials → **+ Create Credentials** → API Key

### 4. Restrict the key
Edit the key → API restrictions → select **Cloud Text-to-Speech API** only → Save

Set Application Restrictions to **None** (HTTP referrer restrictions will block localhost requests)

### 5. Connect in the app
On the preview screen, tap **+ Google TTS** → paste your key → Connect

**Free tier:** 1,000,000 characters/month — enough for daily use indefinitely at no cost.

---

## Voice setup — ElevenLabs (alternative)

ElevenLabs is also supported as a fallback or alternative. Free tier gives 10,000 characters/month (~3–4 sessions).

1. Sign up at [elevenlabs.io](https://elevenlabs.io)
2. Profile → API Keys → generate a key
3. Required scopes: **Text to Speech**, **Voices**
4. On the preview screen, tap **+ ElevenLabs** → paste your key → Connect

If both are connected, Google TTS takes priority.

---

## Voice priority

```
Google TTS → ElevenLabs → Device browser voice
```

Each falls through to the next silently if unavailable or if the API call fails.

---

## Ambient music

Generated in-browser using the Web Audio API — no files, no external service, no copyright issues. An Am7 drone pad (A2 + E3 + A3 + C4 + G3) with slow LFO modulation per voice. Fades in over 4 seconds at session start.

- **Volume slider** — the ♪ slider at the bottom of the session screen (hover to reveal)
- **Auto-ducking** — drops to ~20% volume during voice cues, restores over 1.2 seconds after
- **Pause** — the pause button suspends the AudioContext, so ambient stops completely and resumes exactly where it left off

---

## API keys and privacy

Keys are stored in `localStorage` under the key prefix `pliable_`. They are:
- Never sent anywhere except directly to Google/ElevenLabs from your browser
- Only readable by someone with access to your browser's developer tools on your device
- Not suitable for sharing in a publicly deployed version with the key embedded

For personal use on your own machine, this is fine.

---

## Tech

- React 18 (via CDN, no build step)
- Babel standalone (JSX transpiled in-browser)
- Web Audio API (ambient engine)
- Web Speech API (browser voice fallback)
- Google Cloud Text-to-Speech REST API
- ElevenLabs Text-to-Speech REST API
- `localStorage` for persistence (streaks, API keys)

No npm, no bundler, no framework beyond React. Single HTML file.

---

## Modifying voices

**Google voice** — change `GOOGLE_VOICE` near the top of the script block:
```js
const GOOGLE_VOICE = { languageCode: "en-US", name: "en-US-Journey-F" };
```
Other good options: `en-US-Journey-D` (male), `en-US-Neural2-F`, `en-US-Neural2-C`

Note: Journey voices do not support `pitch` adjustment. Neural2 voices do.

**Speaking rate** — adjust `speakingRate` in the `googleSpeak` function (default `0.9`, range `0.25–4.0`)

**Ambient tuning** — the drone frequencies and LFO rates are in `useAmbient()` inside the script block
