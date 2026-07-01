import React, { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, X, Check, Flame } from "lucide-react";

/* ============================== DATA ============================== */

const FOCUS_AREAS = [
  { id: "hips", label: "Hips & Lower Body", blurb: "Open tight hips, glutes, and low back" },
  { id: "back", label: "Back & Posture", blurb: "Undo the slouch, ease spinal tension" },
  { id: "neck", label: "Shoulders & Neck", blurb: "Release desk-and-phone tightness" },
  { id: "hamstrings", label: "Hamstrings & Legs", blurb: "Lengthen the backs of your legs" },
  { id: "full", label: "Full Body Flow", blurb: "A balanced head-to-toe session" },
  { id: "calm", label: "Calm & Unwind", blurb: "Slow, breath-led, low intensity" },
];

const LEVELS = [
  { id: "beginner", label: "New to this", blurb: "Gentle ranges, longer guidance" },
  { id: "intermediate", label: "Comfortable", blurb: "I stretch sometimes" },
  { id: "advanced", label: "Very flexible", blurb: "Push my edge, deeper holds" },
];

const DURATIONS = [5, 10, 15, 20];

const LEVEL_RANK = { beginner: 0, intermediate: 1, advanced: 2 };

// duration = seconds held PER SIDE if unilateral
// archetype maps each stretch to one of the line-art illustrations (see PoseIllustration)
const LIBRARY = [
  // Shoulders & Neck
  { id: "neck-side", name: "Neck Side Stretch", tags: ["neck"], level: "beginner", duration: 25, unilateral: true, archetype: "standingNeck",
    line: "Tilt your ear toward your shoulder and let the opposite arm relax down. Breathe into the stretch along the side of your neck." },
  { id: "neck-rolls", name: "Slow Neck Rolls", tags: ["neck", "calm"], level: "beginner", duration: 25, unilateral: false, archetype: "standingNeck",
    line: "Let your head drop forward, and slowly roll it in a half-circle from shoulder to shoulder. Keep it slow and easy." },
  { id: "shoulder-rolls", name: "Shoulder Rolls", tags: ["neck", "full"], level: "beginner", duration: 20, unilateral: false, archetype: "standing",
    line: "Roll both shoulders up, back, and down in a big slow circle. Feel the shoulder blades sliding on your back." },
  { id: "cross-body-shoulder", name: "Cross-Body Shoulder Stretch", tags: ["neck"], level: "beginner", duration: 25, unilateral: true, archetype: "standingNeck",
    line: "Bring one arm across your chest and gently hold it with the other. Keep the shoulder down, away from your ear." },
  { id: "thread-needle", name: "Thread the Needle", tags: ["neck", "back"], level: "intermediate", duration: 35, unilateral: true, archetype: "allFours",
    line: "From all fours, slide one arm under your body and rest your shoulder and ear on the mat. Let your upper back open." },
  { id: "eagle-arms", name: "Eagle Arms", tags: ["neck"], level: "intermediate", duration: 25, unilateral: true, archetype: "standing",
    line: "Cross one arm over the other and wrap the forearms, lifting the elbows. Feel the stretch between your shoulder blades." },
  { id: "doorway-chest", name: "Chest Opener", tags: ["neck", "back"], level: "beginner", duration: 30, unilateral: false, archetype: "standing",
    line: "Clasp your hands behind your back and gently lift your chest. Roll the shoulders back and open through the front of your chest." },

  // Back & Posture
  { id: "cat-cow", name: "Cat-Cow Flow", tags: ["back", "full"], level: "beginner", duration: 40, unilateral: false, archetype: "allFours",
    line: "On all fours, arch your back and look up, then round through your spine and tuck your chin. Move slowly with your breath." },
  { id: "childs-pose", name: "Child's Pose", tags: ["back", "hips", "calm"], level: "beginner", duration: 40, unilateral: false, archetype: "childspose",
    line: "Sit your hips back toward your heels and stretch your arms forward, resting your forehead down. Let your whole back lengthen." },
  { id: "seated-twist", name: "Seated Spinal Twist", tags: ["back"], level: "beginner", duration: 30, unilateral: true, archetype: "seatedTwist",
    line: "Sitting tall, place one hand behind you and gently twist your spine toward that side. Lengthen up with each breath before you twist a little further." },
  { id: "sphinx", name: "Sphinx Pose", tags: ["back"], level: "beginner", duration: 30, unilateral: false, archetype: "prone",
    line: "Lying on your stomach, prop up on your forearms and lift your chest. Keep your shoulders relaxed away from your ears." },
  { id: "standing-fold", name: "Standing Forward Fold", tags: ["back", "hamstrings", "full"], level: "beginner", duration: 30, unilateral: false, archetype: "standingFold",
    line: "Hinge forward from your hips and let your upper body hang heavy. Soften your knees and let your neck relax." },
  { id: "cobra", name: "Cobra Pose", tags: ["back"], level: "intermediate", duration: 25, unilateral: false, archetype: "prone",
    line: "Press through your hands and lift your chest, keeping your elbows soft and hips on the mat. Lead with your heart, not your chin." },
  { id: "locust", name: "Locust Pose", tags: ["back"], level: "advanced", duration: 25, unilateral: false, archetype: "prone",
    line: "Lift your chest, arms, and legs off the mat at the same time, reaching long through your fingers and toes." },

  // Hips & Lower Body
  { id: "butterfly", name: "Butterfly Stretch", tags: ["hips"], level: "beginner", duration: 35, unilateral: false, archetype: "seatedCross",
    line: "Sit with the soles of your feet together and let your knees fall open. Sit tall and lean forward only as far as feels easy." },
  { id: "low-lunge", name: "Low Lunge Hip Opener", tags: ["hips", "full"], level: "beginner", duration: 30, unilateral: true, archetype: "standingLunge",
    line: "Step one foot forward into a low lunge and sink your hips gently forward. Feel the stretch through the front of your back hip." },
  { id: "figure-four", name: "Figure-Four Stretch", tags: ["hips"], level: "beginner", duration: 30, unilateral: true, archetype: "supine",
    line: "Lying on your back, cross one ankle over the opposite knee and pull the standing leg toward you. Keep your head relaxed on the floor." },
  { id: "pigeon", name: "Pigeon Pose", tags: ["hips"], level: "intermediate", duration: 40, unilateral: true, archetype: "standingLunge",
    line: "Bring one shin forward across your mat and extend the other leg straight back. Square your hips and breathe into the outer hip." },
  { id: "frog", name: "Frog Pose", tags: ["hips"], level: "advanced", duration: 35, unilateral: false, archetype: "allFours",
    line: "From all fours, widen your knees out to the sides and sink your hips back. Stay propped on your forearms and breathe slowly." },
  { id: "happy-baby", name: "Happy Baby", tags: ["hips", "calm"], level: "beginner", duration: 30, unilateral: false, archetype: "supine",
    line: "Lying on your back, grab the outer edges of your feet and gently draw your knees toward the floor beside your ribs." },

  // Hamstrings & Legs
  { id: "seated-fold", name: "Seated Forward Fold", tags: ["hamstrings"], level: "beginner", duration: 35, unilateral: false, archetype: "seatedFold",
    line: "Sit with your legs extended and hinge forward from your hips, reaching toward your feet. Keep your spine long, not rounded." },
  { id: "standing-hamstring", name: "Standing Hamstring Stretch", tags: ["hamstrings", "full"], level: "beginner", duration: 25, unilateral: true, archetype: "standingFold",
    line: "Extend one heel forward on the ground and hinge forward at your hips, keeping your back flat. Feel the stretch up the back of that leg." },
  { id: "calf-stretch", name: "Calf Stretch", tags: ["hamstrings"], level: "beginner", duration: 20, unilateral: true, archetype: "standingLunge",
    line: "Step one foot back and press the heel toward the floor, keeping the back leg straight. Lean gently into the wall or your own thigh." },
  { id: "wide-fold", name: "Wide-Leg Forward Fold", tags: ["hamstrings", "hips"], level: "intermediate", duration: 30, unilateral: false, archetype: "standingFold",
    line: "Step your feet wide apart and fold forward, letting your head hang heavy between your legs. Keep a soft bend in your knees if you need it." },
  { id: "reclined-hamstring", name: "Reclined Hamstring Stretch", tags: ["hamstrings", "calm"], level: "intermediate", duration: 30, unilateral: true, archetype: "supineLegsUp",
    line: "Lying on your back, loop a towel or your hands behind one thigh and straighten that leg toward the ceiling." },

  // Full body
  { id: "downdog", name: "Downward Dog", tags: ["full", "hamstrings", "back"], level: "beginner", duration: 30, unilateral: false, archetype: "downdog",
    line: "From all fours, lift your hips up and back into an inverted V. Pedal your feet and let your heels reach toward the floor." },
  { id: "side-bend", name: "Standing Side Bend", tags: ["full", "back"], level: "beginner", duration: 20, unilateral: true, archetype: "standingSideBend",
    line: "Reach one arm overhead and lean gently to the opposite side, lengthening through your whole side body." },
  { id: "sun-flow", name: "Slow Sun Flow", tags: ["full"], level: "beginner", duration: 45, unilateral: false, archetype: "standingFold",
    line: "Reach your arms overhead, fold forward, step back to a gentle plank, then rise back up. Move through the sequence slowly, breathing with each step." },

  // Calm
  { id: "box-breathing", name: "Box Breathing", tags: ["calm"], level: "beginner", duration: 50, unilateral: false, archetype: "seatedCross",
    line: "Breathe in for four counts, hold for four, breathe out for four, and hold again for four. Let your shoulders drop with every exhale." },
  { id: "legs-up-wall", name: "Legs Up the Wall", tags: ["calm", "hamstrings"], level: "beginner", duration: 60, unilateral: false, archetype: "supineLegsUp",
    line: "Rest your legs up a wall or chair and let your arms fall open. Close your eyes and let your nervous system settle." },
];

const OPENER = { name: "Settle In", duration: 15, archetype: "seatedCross",
  line: "Find a comfortable space, come to a seat or stand tall, and take a few slow breaths. Let's begin." };
const CLOSER = { name: "Final Rest", duration: 40, archetype: "supine",
  line: "Lie back or sit quietly. Let your breath return to normal and notice how your body feels now, after the work you just did." };

/* ============================== ROUTINE BUILDER ============================== */

function buildRoutine(focus, level, minutes) {
  const allowed = Object.keys(LEVEL_RANK).filter(l => LEVEL_RANK[l] <= LEVEL_RANK[level]);
  let pool = LIBRARY.filter(item => allowed.includes(item.level) &&
    (focus === "full" ? true : item.tags.includes(focus)));
  if (pool.length < 4) pool = LIBRARY.filter(item => allowed.includes(item.level)); // safety net

  // shuffle
  const shuffled = [...pool].sort(() => Math.random() - 0.5);

  const targetSeconds = minutes * 60;
  const reserved = OPENER.duration + CLOSER.duration;
  let budget = Math.max(targetSeconds - reserved, 30);

  const picked = [];
  let i = 0;
  const transition = 8;
  while (budget > 20 && picked.length < 14) {
    const item = shuffled[i % shuffled.length];
    i++;
    const cost = (item.unilateral ? item.duration * 2 : item.duration) + transition;
    if (i > shuffled.length * 3) break; // avoid infinite loop on tiny pools
    picked.push(item);
    budget -= cost;
  }
  if (picked.length === 0) picked.push(shuffled[0]);

  // expand into playable steps
  const steps = [{ kind: "rest", name: OPENER.name, duration: OPENER.duration, line: OPENER.line, archetype: OPENER.archetype }];
  picked.forEach(item => {
    if (item.unilateral) {
      steps.push({ kind: "pose", name: item.name, side: "Right side", duration: item.duration, line: item.line + " Right side.", archetype: item.archetype, mirror: false });
      steps.push({ kind: "pose", name: item.name, side: "Left side", duration: item.duration, line: "Now switch. " + item.line + " Left side.", archetype: item.archetype, mirror: true });
    } else {
      steps.push({ kind: "pose", name: item.name, side: null, duration: item.duration, line: item.line, archetype: item.archetype, mirror: false });
    }
  });
  steps.push({ kind: "rest", name: CLOSER.name, duration: CLOSER.duration, line: CLOSER.line, archetype: CLOSER.archetype });
  return steps;
}

/* ============================== VOICE ============================== */

// ---- Browser fallback (used automatically if no ElevenLabs key is set, or a call fails) ----

const PREFERRED_VOICE_NAME = "zoe";

function scoreVoice(v) {
  const n = v.name.toLowerCase();
  let score = 0;
  if (/natural|neural|premium|enhanced|siri/.test(n)) score += 6;
  if (/ava|samantha|karen|moira|tessa|serena|aria|jenny|libby|olivia|emma|joanna|salli|zoe|nathan|isha|stephanie|noelle/.test(n)) score += 4;
  if (/female/.test(n)) score += 1;
  if (/^en-US|^en_US/.test(v.lang) || v.lang === "en-US") score += 2;
  else if (/^en/.test(v.lang)) score += 1;
  if (/compact/.test(n)) score -= 3;
  if (v.localService) score += 1;
  return score;
}
function getEnglishVoices() {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  return window.speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
}
function findPreferredVoice() {
  const all = getEnglishVoices();
  if (all.length === 0) return null;
  const exact = all.find(v => v.name.toLowerCase() === PREFERRED_VOICE_NAME);
  if (exact) return exact;
  const partial = all.find(v => v.name.toLowerCase().includes(PREFERRED_VOICE_NAME));
  if (partial) return partial;
  return [...all].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
}
function speakBrowser(text) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.86;
  utter.pitch = 0.94;
  const chosen = findPreferredVoice();
  if (chosen) utter.voice = chosen;
  window.speechSynthesis.speak(utter);
}
function stopBrowser() {
  if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
}

// ---- ElevenLabs (real neural voice, requires the user's own free-tier API key) ----

const ELEVEN_VOICE_NAME_PRIORITY = ["sarah", "charlotte", "alice", "matilda", "lily", "jessica", "aria"];
const ELEVEN_MODEL = "eleven_turbo_v2_5"; // cheapest credit rate (0.5 credit/char) — stretches a free-tier quota furthest

async function loadElevenKey() {
  try {
    const res = await window.storage.get("pliable-eleven-key", false);
    return res ? JSON.parse(res.value) : { apiKey: null, voiceId: null, voiceName: null };
  } catch {
    return { apiKey: null, voiceId: null, voiceName: null };
  }
}
async function saveElevenKey(data) {
  try { await window.storage.set("pliable-eleven-key", JSON.stringify(data), false); } catch {}
}

// Known stable ElevenLabs voice IDs that exist on all accounts including free tier.
// These are standard library voices — no voice listing API call required.
const ELEVEN_FALLBACK_VOICES = [
  { voice_id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah" },   // calm, warm, natural
  { voice_id: "pFZP5JQG7iQjIQuC4Bku", name: "Lily" },    // soft, clear
  { voice_id: "jBpfuIE2acCmo8I85R3p", name: "Matilda" }, // gentle, American
];

async function fetchElevenVoices(apiKey) {
  try {
    const res = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: { "xi-api-key": apiKey }
    });
    if (!res.ok) return []; // free tier returns 401/403 here — that's expected
    const data = await res.json();
    return data.voices || [];
  } catch {
    return [];
  }
}

function pickElevenVoice(voices) {
  // If we got voices back (paid tier), pick by name priority
  if (voices.length > 0) {
    for (const name of ELEVEN_VOICE_NAME_PRIORITY) {
      const match = voices.find(v => v.name.toLowerCase() === name);
      if (match) return match;
    }
    return voices[0];
  }
  // Free tier: use a known stable fallback voice
  return ELEVEN_FALLBACK_VOICES[0];
}

async function validateElevenKey(apiKey) {
  // Use the /v1/user endpoint — available on all tiers including free
  const res = await fetch("https://api.elevenlabs.io/v1/user", {
    headers: { "xi-api-key": apiKey }
  });
  if (!res.ok) throw new Error(`Invalid key (${res.status})`);
  return true;
}

async function elevenSpeak(apiKey, voiceId, text) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: { "xi-api-key": apiKey, "Content-Type": "application/json", "Accept": "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: ELEVEN_MODEL,
      voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true },
    }),
  });
  if (!res.ok) throw new Error(`ElevenLabs speech request failed (${res.status})`);
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

// Verifies the key works and resolves a voice to use; returns null on any failure.
async function connectEleven(apiKey) {
  if (!apiKey) return null;
  await validateElevenKey(apiKey); // throws on bad key
  const voices = await fetchElevenVoices(apiKey); // empty on free tier — that's fine
  const chosen = pickElevenVoice(voices);
  if (!chosen) return null;
  return { voiceId: chosen.voice_id, voiceName: chosen.name };
}

// ---- Google Cloud TTS ----
// Free tier: 1,000,000 Neural2/Journey characters/month — far more than ElevenLabs free.
// Voice: en-US-Journey-F — calm, warm, natural female narrator (best for guided instruction).
const GOOGLE_VOICE = { languageCode: "en-US", name: "en-US-Journey-F" };

async function validateGoogleKey(apiKey) {
  const res = await fetch(
    `https://texttospeech.googleapis.com/v1/voices?languageCode=en-US&key=${apiKey}`
  );
  if (!res.ok) throw new Error(`Invalid Google key (${res.status})`);
  return true;
}

async function googleSpeak(apiKey, text) {
  const res = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text },
        voice: GOOGLE_VOICE,
        audioConfig: { audioEncoding: "MP3", speakingRate: 0.9 },
      }),
    }
  );
  if (!res.ok) throw new Error(`Google TTS failed (${res.status})`);
  const data = await res.json();
  // Return a data URL directly — more reliable than blob URLs on mobile Chrome
  return `data:audio/mpeg;base64,${data.audioContent}`;
}

async function elevenSpeakDataUrl(apiKey, voiceId, text) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: { "xi-api-key": apiKey, "Content-Type": "application/json", "Accept": "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: ELEVEN_MODEL,
      voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true },
    }),
  });
  if (!res.ok) throw new Error(`ElevenLabs speech request failed (${res.status})`);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    res.blob().then(blob => reader.readAsDataURL(blob)).catch(reject);
  });
}

// Global AudioContext — created once during a user gesture (session start tap)
// and reused for all subsequent audio. This is the key to bypassing Chrome mobile
// autoplay restrictions: the context is "unlocked" by the gesture even though
// the actual audio comes later via async network calls.
let _audioCtx = null;
function getAudioCtx() {
  if (!_audioCtx) {
    _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return _audioCtx;
}
async function resumeAudioCtx() {
  const ctx = getAudioCtx();
  if (ctx.state === "suspended") await ctx.resume();
}

async function playDataUrl(dataUrl, audioRef, onEnd) {
  await resumeAudioCtx();
  const audio = new Audio(dataUrl);
  audio.preload = "auto";
  audioRef.current = audio;
  if (onEnd) audio.onended = onEnd;
  await audio.play();
}

// ---- Unified narrator ----
function useVoice(enabled, google, eleven, onSpeakStart, onSpeakEnd) {
  const audioRef = useRef(null);

  const speak = useCallback(async (text) => {
    if (!enabled) return;
    stopBrowser();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }

    onSpeakStart?.();

    if (google?.apiKey) {
      try {
        const url = await googleSpeak(google.apiKey, text);
        await playDataUrl(url, audioRef, onSpeakEnd);
        return;
      } catch { onSpeakEnd?.(); }
    }

    if (eleven?.apiKey && eleven?.voiceId) {
      try {
        const url = await elevenSpeakDataUrl(eleven.apiKey, eleven.voiceId, text);
        await playDataUrl(url, audioRef, onSpeakEnd);
        return;
      } catch { onSpeakEnd?.(); }
    }

    speakBrowser(text);
  }, [enabled, google, eleven, onSpeakStart, onSpeakEnd]);

  const stop = useCallback(() => {
    stopBrowser();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
  }, []);

  const unlock = useCallback(() => {
    try { resumeAudioCtx(); } catch {}
  }, []);

  const pauseAudio = useCallback(() => {
    if (audioRef.current) audioRef.current.pause();
    stopBrowser();
  }, []);

  const resumeAudio = useCallback(() => {
    if (audioRef.current) audioRef.current.play().catch(() => {});
  }, []);

  return { speak, stop, unlock, pauseAudio, resumeAudio };
}

// ---- Ambient music engine ----
// Procedurally generated Am7 drone pad using Web Audio API.
// No external files, no copyright. Sounds like a meditation app.
function useAmbient() {
  const ctxRef = useRef(null);
  const masterRef = useRef(null);
  const nodesRef = useRef([]);
  const targetVolRef = useRef(0.13);

  const start = useCallback(() => {
    if (ctxRef.current) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.13, ctx.currentTime + 4);
    masterRef.current = master;

    // Low-pass filter to keep it soft and warm
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700;
    filter.Q.value = 0.4;
    master.connect(filter);
    filter.connect(ctx.destination);

    // Am7 drone: A2, E3, A3, C4, G3 — harmonic and calm
    [[110, 0], [164.8, -3], [220, 2], [261.6, -2], [196, 1]].forEach(([freq, det], i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.detune.value = det;
      g.gain.value = 0.38 / (i + 1);

      // Slow LFO per voice for natural movement
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = 0.05 + i * 0.018;
      lfoG.gain.value = g.gain.value * 0.12;
      lfo.connect(lfoG);
      lfoG.connect(g.gain);
      lfo.start();

      osc.connect(g);
      g.connect(master);
      osc.start();
      nodesRef.current.push(osc, lfo);
    });
  }, []);

  const stop = useCallback(() => {
    if (!masterRef.current) return;
    const ctx = ctxRef.current;
    masterRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
    setTimeout(() => {
      nodesRef.current.forEach(n => { try { n.stop(); } catch {} });
      nodesRef.current = [];
      ctx.close();
      ctxRef.current = null;
      masterRef.current = null;
    }, 1800);
  }, []);

  // Duck during voice cue, restore after
  const duck = useCallback(() => {
    if (!masterRef.current) return;
    masterRef.current.gain.linearRampToValueAtTime(0.03, ctxRef.current.currentTime + 0.25);
  }, []);

  const unduck = useCallback(() => {
    if (!masterRef.current) return;
    masterRef.current.gain.linearRampToValueAtTime(targetVolRef.current, ctxRef.current.currentTime + 1.2);
  }, []);

  const setVolume = useCallback((v) => {
    targetVolRef.current = v;
    if (masterRef.current) {
      masterRef.current.gain.linearRampToValueAtTime(v, ctxRef.current.currentTime + 0.3);
    }
  }, []);

  const pause = useCallback(() => {
    ctxRef.current?.suspend();
  }, []);

  const resume = useCallback(() => {
    ctxRef.current?.resume();
  }, []);

  return { start, stop, duck, unduck, setVolume, pause, resume };
}

async function connectGoogle(apiKey) {
  if (!apiKey) return null;
  await validateGoogleKey(apiKey);
  return { voiceName: "Journey (Google)" };
}

async function loadGoogleKey() {
  try {
    const res = await window.storage.get("pliable-google-key", false);
    return res ? JSON.parse(res.value) : { apiKey: null, voiceName: null };
  } catch {
    return { apiKey: null, voiceName: null };
  }
}
async function saveGoogleKey(data) {
  try { await window.storage.set("pliable-google-key", JSON.stringify(data), false); } catch {}
}

/* ============================== STORAGE ============================== */

async function loadStats() {
  try {
    const res = await window.storage.get("pliable-stats", false);
    return res ? JSON.parse(res.value) : { totalSessions: 0, streak: 0, lastDate: null };
  } catch {
    return { totalSessions: 0, streak: 0, lastDate: null };
  }
}

async function saveCompletion() {
  const today = new Date().toISOString().slice(0, 10);
  const stats = await loadStats();
  let streak = stats.streak || 0;
  if (stats.lastDate) {
    const last = new Date(stats.lastDate);
    const diffDays = Math.round((new Date(today) - last) / 86400000);
    if (diffDays === 1) streak += 1;
    else if (diffDays > 1) streak = 1;
    // diffDays === 0 -> already practiced today, keep streak
  } else {
    streak = 1;
  }
  const next = { totalSessions: (stats.totalSessions || 0) + 1, streak, lastDate: today };
  try { await window.storage.set("pliable-stats", JSON.stringify(next), false); } catch {}
  return next;
}

/* ============================== UI HELPERS ============================== */

function ProgressDots({ step, total }) {
  return (
    <div className="dots">
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className={`dot ${i <= step ? "dot--on" : ""}`} />
      ))}
    </div>
  );
}

function OptionCard({ active, title, blurb, onClick }) {
  return (
    <button className={`option ${active ? "option--active" : ""}`} onClick={onClick}>
      <span className="option__title">{title}</span>
      {blurb && <span className="option__blurb">{blurb}</span>}
    </button>
  );
}

/* ============================== POSE ILLUSTRATIONS ============================== */
// Minimal line-art pictograms, one per pose "archetype". Not anatomical photos —
// schematic direction, in the style of an instructional placard. mirror flips L/R.

function PoseIllustration({ archetype, mirror, size = 96 }) {
  const paths = ARCHETYPE_PATHS[archetype] || ARCHETYPE_PATHS.standing;
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" className="poseIllustration">
      <g transform={mirror ? "translate(160,0) scale(-1,1)" : undefined}>
        {paths.mat && <line x1={paths.mat[0]} y1={paths.mat[1]} x2={paths.mat[2]} y2={paths.mat[3]} className="pose__mat" />}
        {paths.body.map((d, i) => <path key={i} d={d} className="pose__limb" />)}
        <circle cx={paths.head[0]} cy={paths.head[1]} r="9" className="pose__head" />
      </g>
    </svg>
  );
}

const ARCHETYPE_PATHS = {
  standing: {
    mat: [20, 150, 140, 150],
    body: ["M80,108 L80,70", "M80,108 L66,150", "M80,108 L94,150", "M80,75 L58,98", "M80,75 L102,98"],
    head: [80, 58],
  },
  standingNeck: {
    mat: [20, 150, 140, 150],
    body: ["M82,108 L82,72", "M82,108 L68,150", "M82,108 L96,150", "M82,76 L62,108", "M97,62 L82,76"],
    head: [100, 52],
  },
  standingFold: {
    mat: [20, 150, 140, 150],
    body: ["M85,108 L70,150", "M85,108 L100,150", "M85,108 Q60,118 48,140", "M60,122 L40,118", "M60,122 L46,135"],
    head: [44, 142],
  },
  standingSideBend: {
    mat: [20, 150, 140, 150],
    body: ["M80,112 L74,150", "M80,112 L92,150", "M80,112 Q90,90 100,66", "M95,75 L116,58"],
    head: [104, 60],
  },
  standingLunge: {
    mat: [16, 150, 144, 150],
    body: ["M70,112 L40,148", "M70,112 L108,140 L132,150", "M70,112 L86,76", "M86,80 L62,98", "M86,80 L110,92"],
    head: [92, 66],
  },
  allFours: {
    mat: [16, 148, 144, 148],
    body: ["M48,118 L48,148", "M114,128 L114,148", "M48,118 Q80,98 114,128", "M44,112 L48,118"],
    head: [38, 104],
  },
  downdog: {
    mat: [16, 148, 144, 148],
    body: ["M40,148 L86,76", "M86,76 L138,148", "M86,76 L62,92"],
    head: [50, 130],
  },
  childspose: {
    mat: [16, 148, 144, 148],
    body: ["M108,118 L120,148", "M108,118 L96,148", "M108,118 Q70,128 42,132", "M42,132 L42,118"],
    head: [40, 128],
  },
  seatedCross: {
    mat: [24, 148, 136, 148],
    body: ["M80,140 L56,148", "M80,140 L104,148", "M80,140 L80,92", "M80,108 L58,128", "M80,108 L102,128"],
    head: [80, 76],
  },
  seatedFold: {
    mat: [16, 148, 144, 148],
    body: ["M58,140 L138,140", "M58,140 L96,116", "M96,116 L122,108", "M96,116 L130,128"],
    head: [126, 104],
  },
  seatedTwist: {
    mat: [24, 148, 136, 148],
    body: ["M80,140 L60,148", "M80,140 L100,148", "M80,140 L88,92", "M88,108 L108,118", "M88,108 L66,96"],
    head: [96, 78],
  },
  prone: {
    mat: [16, 148, 144, 148],
    body: ["M40,138 L92,138", "M92,138 Q112,128 120,104", "M108,112 L96,128", "M108,112 L122,122"],
    head: [128, 96],
  },
  supine: {
    mat: [16, 130, 144, 130],
    body: ["M42,118 L78,118", "M78,118 L70,86", "M78,118 L100,90", "M70,86 L52,78", "M100,90 L114,80"],
    head: [38, 116],
  },
  supineLegsUp: {
    mat: [16, 132, 90, 132],
    body: ["M30,120 L72,120", "M72,120 L72,40", "M55,98 L72,70", "M85,98 L72,70"],
    head: [24, 118],
  },
};

/* ============================== MAIN APP ============================== */

export default function Pliable() {
  const [stage, setStage] = useState("welcome"); // welcome | onboard | preview | session | complete
  const [step, setStep] = useState(0);
  const [focus, setFocus] = useState(null);
  const [level, setLevel] = useState(null);
  const [minutes, setMinutes] = useState(null);
  const [routine, setRoutine] = useState([]);
  const [stats, setStats] = useState(null);
  const [voiceOn, setVoiceOn] = useState(true);
  const [eleven, setEleven] = useState({ apiKey: null, voiceId: null, voiceName: null });
  const [elevenState, setElevenState] = useState("idle");
  const [google, setGoogle] = useState({ apiKey: null, voiceName: null });
  const [googleState, setGoogleState] = useState("idle");

  useEffect(() => { loadStats().then(setStats); }, []);

  // Reconnect saved providers on load
  useEffect(() => {
    loadElevenKey().then(async (saved) => {
      if (!saved.apiKey) return;
      setElevenState("checking");
      try {
        const result = await connectEleven(saved.apiKey);
        if (result) { setEleven({ apiKey: saved.apiKey, ...result }); setElevenState("connected"); }
        else setElevenState("error");
      } catch { setElevenState("error"); }
    });
    loadGoogleKey().then(async (saved) => {
      if (!saved.apiKey) return;
      setGoogleState("checking");
      try {
        const result = await connectGoogle(saved.apiKey);
        if (result) { setGoogle({ apiKey: saved.apiKey, ...result }); setGoogleState("connected"); }
        else setGoogleState("error");
      } catch { setGoogleState("error"); }
    });
  }, []);

  const connectElevenLabs = async (apiKey) => {
    setElevenState("checking");
    try {
      const result = await connectEleven(apiKey);
      if (result) {
        const next = { apiKey, ...result };
        setEleven(next); setElevenState("connected"); saveElevenKey(next);
        return true;
      }
      setElevenState("error"); return false;
    } catch { setElevenState("error"); return false; }
  };

  const disconnectElevenLabs = () => {
    setEleven({ apiKey: null, voiceId: null, voiceName: null });
    setElevenState("idle");
    saveElevenKey({ apiKey: null, voiceId: null, voiceName: null });
  };

  const connectGoogleTTS = async (apiKey) => {
    setGoogleState("checking");
    try {
      const result = await connectGoogle(apiKey);
      if (result) {
        const next = { apiKey, ...result };
        setGoogle(next); setGoogleState("connected"); saveGoogleKey(next);
        return true;
      }
      setGoogleState("error"); return false;
    } catch { setGoogleState("error"); return false; }
  };

  const disconnectGoogle = () => {
    setGoogle({ apiKey: null, voiceName: null });
    setGoogleState("idle");
    saveGoogleKey({ apiKey: null, voiceName: null });
  };

  const startOnboard = () => { setStage("onboard"); setStep(0); };

  const choose = (setter, val, isLast) => {
    setter(val);
    if (isLast) {
      // build routine using latest values (val applies to the field being set)
    } else {
      setStep(s => s + 1);
    }
  };

  useEffect(() => {
    if (focus && level && minutes) {
      setRoutine(buildRoutine(focus, level, minutes));
      setStage("preview");
    }
  }, [focus, level, minutes]);

  const restart = () => {
    setFocus(null); setLevel(null); setMinutes(null); setRoutine([]);
    setStage("welcome"); setStep(0);
  };

  return (
    <div className="app">
      <Style />
      {stage === "welcome" && <Welcome stats={stats} onStart={startOnboard} />}
      {stage === "onboard" && (
        <Onboard
          step={step}
          setStep={setStep}
          focus={focus} setFocus={(v) => choose(setFocus, v, false)}
          level={level} setLevel={(v) => choose(setLevel, v, false)}
          minutes={minutes} setMinutes={(v) => { setMinutes(v); }}
        />
      )}
      {stage === "preview" && (
        <Preview
          focus={focus} level={level} minutes={minutes} routine={routine}
          voiceOn={voiceOn} setVoiceOn={setVoiceOn}
          google={google} googleState={googleState}
          onConnectGoogle={connectGoogleTTS} onDisconnectGoogle={disconnectGoogle}
          eleven={eleven} elevenState={elevenState}
          onConnectEleven={connectElevenLabs} onDisconnectEleven={disconnectElevenLabs}
          onBegin={() => { try { resumeAudioCtx(); } catch {} setStage("session"); }}
          onBack={() => { setMinutes(null); setStage("onboard"); setStep(2); }}
        />
      )}
      {stage === "session" && (
        <Session
          routine={routine} voiceOn={voiceOn} setVoiceOn={setVoiceOn}
          google={google} eleven={eleven}
          onExit={() => setStage("preview")}
          onComplete={async () => { const s = await saveCompletion(); setStats(s); setStage("complete"); }}
        />
      )}
      {stage === "complete" && <Complete stats={stats} onRestart={restart} />}
    </div>
  );
}

/* ----------------------------- Welcome ----------------------------- */

function Welcome({ stats, onStart }) {
  return (
    <div className="screen screen--center">
      <div className="brandmark">pliable</div>
      <h1 className="hero">Move slower.<br />Hold longer.<br />Feel it tomorrow.</h1>
      <p className="lede">A short, voice-guided stretching session built around what your body needs right now.</p>
      {stats && stats.streak > 0 && (
        <div className="streakPill"><Flame size={16} /> {stats.streak}-day streak &middot; {stats.totalSessions} sessions</div>
      )}
      <button className="btn btn--primary btn--lg" onClick={onStart}>Begin a session</button>
      <p className="footnote">Takes 30 seconds. Narrated by your device's voice, or connect ElevenLabs for a better one — no headphones required, but they help.</p>
    </div>
  );
}

/* ----------------------------- Onboard ----------------------------- */

function Onboard({ step, setStep, focus, setFocus, level, setLevel, minutes, setMinutes }) {
  const questions = ["What needs the most attention today?", "How would you describe your flexibility?", "How long do you have?"];
  return (
    <div className="screen">
      <div className="onboardHead">
        <button className="linkBack" onClick={() => step > 0 && setStep(step - 1)} style={{ visibility: step === 0 ? "hidden" : "visible" }}>← Back</button>
        <ProgressDots step={step} total={3} />
      </div>
      <h2 className="question">{questions[step]}</h2>

      {step === 0 && (
        <div className="grid grid--2">
          {FOCUS_AREAS.map(f => (
            <OptionCard key={f.id} title={f.label} blurb={f.blurb} active={focus === f.id} onClick={() => setFocus(f.id)} />
          ))}
        </div>
      )}

      {step === 1 && (
        <div className="grid grid--1">
          {LEVELS.map(l => (
            <OptionCard key={l.id} title={l.label} blurb={l.blurb} active={level === l.id} onClick={() => setLevel(l.id)} />
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="grid grid--4">
          {DURATIONS.map(d => (
            <OptionCard key={d} title={`${d} min`} active={minutes === d} onClick={() => setMinutes(d)} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ----------------------------- Preview ----------------------------- */

function Preview({ focus, level, minutes, routine, voiceOn, setVoiceOn,
  google, googleState, onConnectGoogle, onDisconnectGoogle,
  eleven, elevenState, onConnectEleven, onDisconnectEleven,
  onBegin, onBack }) {
  const focusLabel = FOCUS_AREAS.find(f => f.id === focus)?.label;
  const poseCount = routine.filter(s => s.kind === "pose").length;
  const { speak } = useVoice(true, google, eleven);
  const [googleKey, setGoogleKey] = useState("");
  const [elevenKey, setElevenKey] = useState("");
  const [openPanel, setOpenPanel] = useState(null); // "google" | "eleven" | null

  const handleConnectGoogle = async () => {
    if (!googleKey.trim()) return;
    const ok = await onConnectGoogle(googleKey.trim());
    if (ok) { setGoogleKey(""); setOpenPanel(null); }
  };
  const handleConnectEleven = async () => {
    if (!elevenKey.trim()) return;
    const ok = await onConnectEleven(elevenKey.trim());
    if (ok) { setElevenKey(""); setOpenPanel(null); }
  };

  const activeVoice = googleState === "connected"
    ? `${google.voiceName} · 1M chars/month free`
    : elevenState === "connected"
      ? `${eleven.voiceName} (ElevenLabs) · 10K chars/month free`
      : "Device voice (AI narrator not connected)";

  const isChecking = googleState === "checking" || elevenState === "checking";

  return (
    <div className="screen">
      <button className="linkBack" onClick={onBack}>← Adjust</button>
      <div className="previewHead">
        <span className="eyebrow">{minutes} min &middot; {focusLabel}</span>
        <h2 className="question" style={{ marginBottom: 4 }}>Your session is ready</h2>
        <p className="lede" style={{ marginTop: 0 }}>{poseCount} stretches, guided by voice, ending with a quiet moment to rest.</p>
      </div>

      <div className="routineList">
        {routine.map((s, i) => (
          <div className="routineRow" key={i}>
            <span className="routineRow__icon"><PoseIllustration archetype={s.archetype} mirror={s.mirror} size={44} /></span>
            <span className="routineRow__name">{s.name}{s.side ? ` · ${s.side}` : ""}</span>
            <span className="routineRow__dur">{s.duration}s</span>
          </div>
        ))}
      </div>

      <div className="voicePanel">
        <button className="voiceToggle" onClick={() => setVoiceOn(v => !v)}>
          {voiceOn ? <Volume2 size={16} /> : <VolumeX size={16} />} Voice guidance {voiceOn ? "on" : "off"}
        </button>

        {voiceOn && (
          <>
            <div className="voiceStatus">
              <span className={googleState === "connected" || elevenState === "connected" ? "voiceStatus__ok" : "voiceStatus__warn"}>
                {isChecking ? "Connecting…" : activeVoice}
              </span>
              <button className="voiceStatus__test" onClick={() => speak("Settle in, take a slow breath, and let your shoulders soften.")}>Test</button>
            </div>

            <div className="providerRow">
              {/* Google TTS */}
              {googleState === "connected" ? (
                <button className="providerChip providerChip--on" onClick={onDisconnectGoogle}>Google ✓</button>
              ) : (
                <button className="providerChip" onClick={() => setOpenPanel(openPanel === "google" ? null : "google")}>
                  + Google TTS
                </button>
              )}
              {/* ElevenLabs */}
              {elevenState === "connected" ? (
                <button className="providerChip providerChip--on" onClick={onDisconnectEleven}>ElevenLabs ✓</button>
              ) : (
                <button className="providerChip" onClick={() => setOpenPanel(openPanel === "eleven" ? null : "eleven")}>
                  + ElevenLabs
                </button>
              )}
            </div>

            {openPanel === "google" && googleState !== "connected" && (
              <div className="keyPanel">
                <label className="voicePicker__label">Google Cloud API key</label>
                <div className="keyPanel__row">
                  <input type="password" className="keyPanel__input" placeholder="AIza…"
                    value={googleKey} onChange={(e) => setGoogleKey(e.target.value)} />
                  <button className="voicePicker__test" onClick={handleConnectGoogle} disabled={googleState === "checking"}>
                    {googleState === "checking" ? "…" : "Connect"}
                  </button>
                </div>
                {googleState === "error" && <p className="keyPanel__error">Key not accepted — check it and try again.</p>}
                <p className="keyPanel__hint">cloud.google.com → Console → APIs &amp; Services → Credentials → Create API key. Enable Cloud Text-to-Speech API. 1M free chars/month.</p>
              </div>
            )}

            {openPanel === "eleven" && elevenState !== "connected" && (
              <div className="keyPanel">
                <label className="voicePicker__label">ElevenLabs API key</label>
                <div className="keyPanel__row">
                  <input type="password" className="keyPanel__input" placeholder="sk_…"
                    value={elevenKey} onChange={(e) => setElevenKey(e.target.value)} />
                  <button className="voicePicker__test" onClick={handleConnectEleven} disabled={elevenState === "checking"}>
                    {elevenState === "checking" ? "…" : "Connect"}
                  </button>
                </div>
                {elevenState === "error" && <p className="keyPanel__error">Key not accepted — check it and try again.</p>}
                <p className="keyPanel__hint">elevenlabs.io → Profile → API Keys. 10K free chars/month. Scopes needed: Text to Speech, Voices.</p>
              </div>
            )}
          </>
        )}
      </div>

      <button className="btn btn--primary btn--lg" onClick={onBegin}>Start session</button>
    </div>
  );
}

/* ----------------------------- Session ----------------------------- */

function Session({ routine, voiceOn, setVoiceOn, google, eleven, onExit, onComplete }) {
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(routine[0]?.duration || 0);
  const [paused, setPaused] = useState(false);
  const [ambientVol, setAmbientVol] = useState(0.13);
  const ambient = useAmbient();
  const { speak, stop, unlock, pauseAudio, resumeAudio } = useVoice(
    voiceOn, google, eleven, ambient.duck, ambient.unduck
  );
  const current = routine[index];
  const total = routine.length;

  // start ambient on mount, stop on unmount
  useEffect(() => {
    ambient.start();
    return () => ambient.stop();
    // eslint-disable-next-line
  }, []);

  // speak on step change
  useEffect(() => {
    if (!current) return;
    setRemaining(current.duration);
    speak(current.line);
    return () => stop();
    // eslint-disable-next-line
  }, [index]);

  // countdown
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) { goNext(); return 0; }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [paused, index]);

  const goNext = () => {
    if (index < total - 1) setIndex(i => i + 1);
    else { stop(); ambient.stop(); onComplete(); }
  };
  const goBack = () => { if (index > 0) setIndex(i => i - 1); };

  if (!current) return null;
  const pct = 1 - remaining / current.duration;
  const circumference = 2 * Math.PI * 132;
  const dashoffset = circumference * (1 - pct);

  return (
    <div className="screen screen--session">
      <div className="sessionTop">
        <button className="iconBtn" onClick={() => { stop(); ambient.stop(); onExit(); }}><X size={18} /></button>
        <div className="sessionProgressBar">
          <div className="sessionProgressBar__fill" style={{ width: `${((index) / total) * 100}%` }} />
        </div>
        <button className="iconBtn" onClick={() => setVoiceOn(v => !v)}>{voiceOn ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
      </div>

      <span className="eyebrow">{current.kind === "rest" ? "Breathe" : `Stretch ${index} of ${total - 2}`}</span>
      <h2 className="poseName">{current.name}</h2>
      {current.side && <span className="poseSide">{current.side}</span>}

      <div className="breathWrap">
        <svg width="300" height="300" viewBox="0 0 300 300" className="ring">
          <circle cx="150" cy="150" r="132" className="ring__track" />
          <circle cx="150" cy="150" r="132" className="ring__fill"
            style={{ strokeDasharray: circumference, strokeDashoffset: dashoffset }} />
        </svg>
        <div className="breathCircle" style={{ animationPlayState: paused ? "paused" : "running" }}>
          <PoseIllustration archetype={current.archetype} mirror={current.mirror} size={160} />
        </div>
      </div>
      <span className="timePill">{remaining}s</span>

      <p className="poseLine">{current.line}</p>

      <div className="sessionControls">
        <button className="iconBtn iconBtn--ghost" onClick={goBack}><SkipBack size={20} /></button>
        <button className="iconBtn iconBtn--primary" onClick={() => setPaused(p => {
          const next = !p;
          if (next) { pauseAudio(); ambient.pause(); } else { resumeAudio(); ambient.resume(); }
          return next;
        })}>
          {paused ? <Play size={22} /> : <Pause size={22} />}
        </button>
        <button className="iconBtn iconBtn--ghost" onClick={goNext}><SkipForward size={20} /></button>
      </div>

      <div className="ambientControl">
        <span className="ambientControl__label">♪</span>
        <input type="range" min="0" max="0.28" step="0.01"
          value={ambientVol}
          onChange={(e) => { const v = parseFloat(e.target.value); setAmbientVol(v); ambient.setVolume(v); }}
          className="ambientControl__slider"
        />
      </div>
    </div>
  );
}

/* ----------------------------- Complete ----------------------------- */

function Complete({ stats, onRestart }) {
  return (
    <div className="screen screen--center">
      <div className="checkBadge"><Check size={28} /></div>
      <h2 className="question">Session complete</h2>
      <p className="lede">Notice how your body feels right now. That's the work doing its job.</p>
      {stats && (
        <div className="streakPill"><Flame size={16} /> {stats.streak}-day streak &middot; {stats.totalSessions} sessions total</div>
      )}
      <button className="btn btn--primary btn--lg" onClick={onRestart}>Start another</button>
    </div>
  );
}

/* ============================== STYLES ============================== */

function Style() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap');

      :root {
        --ink: #15191a;
        --surface: #1d2422;
        --surface-2: #242c29;
        --clay: #c97b4a;
        --clay-bright: #e2935f;
        --sage: #93ab85;
        --sage-dim: #5d6e56;
        --paper: #f4efe6;
        --paper-dim: #b9c0b9;
      }

      .app {
        min-height: 100vh;
        background: radial-gradient(120% 100% at 50% 0%, #1f2725 0%, #15191a 60%);
        color: var(--paper);
        font-family: 'Inter', -apple-system, sans-serif;
        display: flex;
        justify-content: center;
        box-sizing: border-box;
      }
      .app * { box-sizing: border-box; }

      .screen {
        width: 100%;
        max-width: 720px;
        min-height: 100vh;
        padding: 48px 48px 56px;
        display: flex;
        flex-direction: column;
      }
      .screen--center { justify-content: center; align-items: center; text-align: center; }
      .screen--session { align-items: center; text-align: center; }

      .brandmark {
        font-family: 'Fraunces', serif;
        font-weight: 500;
        font-style: italic;
        font-size: 18px;
        letter-spacing: 0.06em;
        color: var(--sage);
        margin-bottom: 36px;
      }

      .hero {
        font-family: 'Fraunces', serif;
        font-weight: 500;
        font-size: 52px;
        line-height: 1.1;
        margin: 0 0 20px;
        color: var(--paper);
      }

      .lede { color: var(--paper-dim); font-size: 18px; line-height: 1.6; max-width: 480px; margin: 0 0 32px; }
      .footnote { color: var(--paper-dim); font-size: 14px; margin-top: 20px; opacity: 0.7; max-width: 380px; }

      .streakPill {
        display: inline-flex; align-items: center; gap: 8px;
        background: rgba(201,123,74,0.14); color: var(--clay-bright);
        border: 1px solid rgba(201,123,74,0.35);
        padding: 10px 20px; border-radius: 999px; font-size: 16px; font-weight: 500;
        margin-bottom: 32px;
      }

      .btn {
        border: none; border-radius: 16px; cursor: pointer; font-family: 'Inter', sans-serif;
        transition: transform 0.15s ease, background 0.15s ease;
      }
      .btn--primary { background: var(--clay); color: #1a1410; }
      .btn--primary:hover { background: var(--clay-bright); transform: translateY(-1px); }
      .btn--lg { padding: 22px 36px; font-size: 20px; font-weight: 600; width: 100%; max-width: 440px; }

      .onboardHead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 36px; }
      .linkBack { background: none; border: none; color: var(--paper-dim); font-size: 16px; cursor: pointer; padding: 0; align-self: flex-start; }
      .linkBack:hover { color: var(--paper); }

      .dots { display: flex; gap: 8px; }
      .dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(244,239,230,0.18); }
      .dot--on { background: var(--clay); }

      .question {
        font-family: 'Fraunces', serif; font-weight: 500; font-size: 34px; line-height: 1.2;
        margin: 0 0 28px;
      }

      .eyebrow { font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; color: var(--sage); font-weight: 600; }

      .grid { display: grid; gap: 14px; }
      .grid--1 { grid-template-columns: 1fr; }
      .grid--2 { grid-template-columns: 1fr 1fr; }
      .grid--4 { grid-template-columns: repeat(4, 1fr); }

      .option {
        background: var(--surface); border: 1px solid rgba(244,239,230,0.08);
        border-radius: 18px; padding: 22px 20px; text-align: left; cursor: pointer;
        display: flex; flex-direction: column; gap: 6px;
        transition: border-color 0.15s ease, background 0.15s ease;
        min-height: 80px;
      }
      .grid--4 .option { align-items: center; text-align: center; padding: 20px 10px; min-height: 72px; }
      .option:hover { border-color: rgba(201,123,74,0.4); }
      .option--active { background: var(--surface-2); border-color: var(--clay); }
      .option__title { font-size: 18px; font-weight: 600; color: var(--paper); }
      .option__blurb { font-size: 14px; color: var(--paper-dim); line-height: 1.4; }

      .previewHead { margin-bottom: 22px; }
      .routineList { background: var(--surface); border-radius: 20px; padding: 8px 20px; margin-bottom: 22px; max-height: 380px; overflow-y: auto; }
      .routineRow { display: flex; align-items: center; gap: 14px; padding: 13px 0; border-bottom: 1px solid rgba(244,239,230,0.06); font-size: 17px; }
      .routineRow:last-child { border-bottom: none; }
      .routineRow__icon { flex-shrink: 0; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }
      .routineRow__name { flex: 1; color: var(--paper); }
      .routineRow__dur { color: var(--paper-dim); font-size: 15px; }

      .pose__limb { fill: none; stroke: var(--paper); stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
      .pose__head { fill: var(--clay); }
      .pose__mat { stroke: var(--sage-dim); stroke-width: 5; stroke-linecap: round; opacity: 0.55; }
      .routineRow__icon .pose__limb { stroke-width: 9; }

      .voicePanel { margin-bottom: 22px; }
      .voiceToggle {
        display: flex; align-items: center; gap: 10px; justify-content: center;
        background: none; border: 1px solid rgba(244,239,230,0.14); color: var(--paper-dim);
        border-radius: 999px; padding: 12px 22px; font-size: 15px; cursor: pointer; margin: 0 auto 16px;
      }
      .voiceStatus {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        background: var(--surface); border-radius: 14px; padding: 14px 18px; font-size: 14px;
      }
      .voiceStatus__ok { color: var(--sage); }
      .voiceStatus__warn { color: var(--paper-dim); }
      .voiceStatus__test {
        background: none; border: 1px solid var(--clay); color: var(--clay-bright);
        border-radius: 10px; padding: 7px 16px; font-size: 14px; cursor: pointer; flex-shrink: 0;
      }
      .debugLink {
        display: block; width: 100%; text-align: center; background: none; border: none;
        color: var(--paper-dim); font-size: 13px; text-decoration: underline; cursor: pointer; padding: 10px 0 0;
      }
      .keyPanel { background: var(--surface); border-radius: 16px; padding: 18px 20px; margin-top: 10px; }
      .voicePicker__label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--sage); font-weight: 600; }
      .keyPanel__row { display: flex; gap: 10px; margin-top: 10px; }
      .keyPanel__input {
        flex: 1; background: var(--surface-2); color: var(--paper); border: 1px solid rgba(244,239,230,0.12);
        border-radius: 12px; padding: 12px 14px; font-size: 15px; font-family: 'Inter', sans-serif;
      }
      .voicePicker__test {
        background: none; border: 1px solid var(--clay); color: var(--clay-bright);
        border-radius: 12px; padding: 0 18px; font-size: 15px; cursor: pointer;
      }
      .voicePicker__test:disabled { opacity: 0.5; cursor: default; }
      .keyPanel__hint { font-size: 12px; color: var(--paper-dim); margin: 12px 0 0; line-height: 1.5; opacity: 0.8; }
      .keyPanel__error { font-size: 12px; color: #e07070; margin: 8px 0 0; }
      .providerRow { display: flex; gap: 10px; margin-top: 12px; }
      .providerChip {
        flex: 1; background: var(--surface); border: 1px solid rgba(244,239,230,0.14);
        color: var(--paper-dim); border-radius: 12px; padding: 12px 14px; font-size: 14px; cursor: pointer;
        transition: border-color 0.15s;
      }
      .providerChip:hover { border-color: rgba(201,123,74,0.5); }
      .providerChip--on { border-color: var(--sage); color: var(--sage); background: rgba(147,171,133,0.1); }

      /* ---- Session screen — primary iPad workout view ---- */
      .sessionTop { display: flex; align-items: center; gap: 16px; width: 100%; margin-bottom: 36px; }
      .iconBtn {
        background: var(--surface); border: 1px solid rgba(244,239,230,0.1); color: var(--paper);
        width: 52px; height: 52px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center; cursor: pointer;
        flex-shrink: 0;
      }
      .iconBtn--ghost { background: transparent; border-color: transparent; }
      .iconBtn--primary { background: var(--clay); color: #1a1410; width: 72px; height: 72px; border: none; }
      .sessionProgressBar { flex: 1; height: 4px; background: rgba(244,239,230,0.1); border-radius: 2px; overflow: hidden; }
      .sessionProgressBar__fill { height: 100%; background: var(--clay); transition: width 0.4s ease; }

      .poseName { font-family: 'Fraunces', serif; font-weight: 500; font-size: 42px; margin: 12px 0 0; line-height: 1.1; }
      .poseSide { color: var(--sage); font-size: 18px; font-weight: 600; margin-top: 6px; display: block; }

      .breathWrap { position: relative; width: 300px; height: 300px; margin: 32px 0 12px; display: flex; align-items: center; justify-content: center; }
      .ring { position: absolute; top: 0; left: 0; transform: rotate(-90deg); }
      .ring__track { fill: none; stroke: rgba(244,239,230,0.08); stroke-width: 5; }
      .ring__fill { fill: none; stroke: var(--clay); stroke-width: 5; stroke-linecap: round; transition: stroke-dashoffset 1s linear; }
      .breathCircle {
        width: 222px; height: 222px; border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, var(--sage-dim), var(--surface-2) 70%);
        display: flex; align-items: center; justify-content: center;
        animation: breathe 8s ease-in-out infinite;
        box-shadow: 0 0 60px rgba(147,171,133,0.2);
      }
      .breathCircle .pose__limb { stroke: var(--paper); }
      @keyframes breathe {
        0%, 100% { transform: scale(0.93); }
        50% { transform: scale(1.05); }
      }
      @media (prefers-reduced-motion: reduce) { .breathCircle { animation: none; } }

      .timePill {
        font-family: 'Fraunces', serif; font-size: 20px; color: var(--paper-dim);
        background: var(--surface); border-radius: 999px; padding: 6px 22px; margin-bottom: 20px;
      }

      .poseLine { color: var(--paper-dim); font-size: 18px; line-height: 1.65; max-width: 520px; margin: 0 0 36px; }

      .sessionControls { display: flex; align-items: center; gap: 32px; margin-top: auto; padding-bottom: 4px; }

      .ambientControl {
        display: flex; align-items: center; gap: 10px; margin-top: 16px; margin-bottom: 4px;
        opacity: 0.5; transition: opacity 0.2s;
      }
      .ambientControl:hover { opacity: 1; }
      .ambientControl__label { color: var(--sage); font-size: 16px; }
      .ambientControl__slider { width: 120px; accent-color: var(--sage); cursor: pointer; }

      .checkBadge {
        width: 72px; height: 72px; border-radius: 50%; background: rgba(147,171,133,0.15);
        color: var(--sage); border: 1px solid rgba(147,171,133,0.4);
        display: flex; align-items: center; justify-content: center; margin-bottom: 24px;
      }

      @media (max-width: 600px) {
        .screen { padding: 32px 24px 40px; }
        .hero { font-size: 36px; }
        .question { font-size: 26px; }
        .poseName { font-size: 30px; }
        .breathWrap { width: 220px; height: 220px; }
        .breathCircle { width: 162px; height: 162px; }
        .grid--2 { grid-template-columns: 1fr; }
        .btn--lg { font-size: 17px; padding: 18px 28px; }
      }

    `}</style>
  );
}
