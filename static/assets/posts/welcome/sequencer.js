import { chordsInKey, noteFrequency, soundChord } from "./chord-voices.js";

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const bassDegrees = [0, 0, 2, 4, 0, 6, 2, 4];
const stepLength = 30 / 108;

function playTone(context, output, time, { type, frequency, endFrequency, volume, duration }) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, time);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, time + duration);
  envelope.gain.setValueAtTime(volume, time);
  envelope.gain.exponentialRampToValueAtTime(0.001, time + duration);
  oscillator.connect(envelope).connect(output);
  oscillator.start(time);
  oscillator.stop(time + duration);
}

function playNoise(context, output, noise, time, { frequency, volume, duration }) {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const envelope = context.createGain();
  source.buffer = noise;
  filter.type = "highpass";
  filter.frequency.value = frequency;
  envelope.gain.setValueAtTime(volume, time);
  envelope.gain.exponentialRampToValueAtTime(0.001, time + duration);
  source.connect(filter).connect(envelope).connect(output);
  source.start(time);
  source.stop(time + duration);
}

const voices = {
  kick(context, output, noise, time) {
    playTone(context, output, time, {
      type: "sine", frequency: 140, endFrequency: 45, volume: 0.75, duration: 0.19,
    });
  },
  snare(context, output, noise, time) {
    playNoise(context, output, noise, time, { frequency: 950, volume: 0.5, duration: 0.13 });
  },
  hat(context, output, noise, time) {
    playNoise(context, output, noise, time, { frequency: 7000, volume: 0.26, duration: 0.055 });
  },
  bass(context, output, noise, time, note) {
    const frequency = noteFrequency(note);
    playTone(context, output, time, {
      type: "triangle", frequency, endFrequency: frequency, volume: 0.36, duration: 0.17,
    });
  },
};

function createNoise(context) {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.15), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function setupSequencer(element) {
  const play = element.querySelector("[data-play]");
  const status = element.querySelector("[data-status]");
  const key = element.querySelector("[data-key]");
  const sevenths = element.querySelector("[data-sevenths]");
  const chordChoices = [...element.querySelectorAll("[data-chord]")];
  const steps = [...element.querySelectorAll("[data-bar]")].flatMap((bar) => {
    const chordPads = [...bar.querySelectorAll("[data-chord-step]")];
    const tracks = [...bar.querySelectorAll("[data-voice]")].map((row) => ({
      voice: voices[row.dataset.voice],
      pads: [...row.querySelectorAll("[data-pad]")],
    }));

    return [...bar.querySelectorAll("[data-beat]")].map((beat, index) => {
      const pads = tracks.map(({ voice, pads }) => ({ voice, pad: pads[index] }));
      const chordPad = chordPads[index];
      const { defaultDegree } = chordPad.dataset;
      const degree = defaultDegree === undefined ? undefined : Number(defaultDegree);
      return { pads, chordPad, degree, cells: [beat, chordPad, ...pads.map(({ pad }) => pad)] };
    });
  });

  if (!AudioContextClass) {
    status.textContent = "This browser doesn’t support the audio used by the sequencer.";
    return;
  }

  let context;
  let noise;
  let output;
  let timer;
  let frame;
  let preview;
  let nextStep = 0;
  let nextTime = 0;
  let currentStep = -1;
  let selectedDegree = 0;
  let chords;
  const scheduled = [];

  async function startAudio() {
    context ??= new AudioContextClass();
    if (context.state !== "running") await context.resume();
  }

  function stopPreview() {
    if (!preview) return;
    const now = context.currentTime;
    preview.gain.cancelScheduledValues(now);
    preview.gain.setTargetAtTime(0, now, 0.01);
    preview = undefined;
  }

  function highlight(step) {
    steps[currentStep]?.cells.forEach((cell) => cell.classList.remove("is-current"));
    steps[step]?.cells.forEach((cell) => cell.classList.add("is-current"));
    currentStep = step;
  }

  function updateChordPad(step) {
    const chord = chords[step.degree];
    step.chordPad.textContent = chord?.stepName ?? "";
    step.chordPad.classList.toggle("has-chord", Boolean(chord));
    step.chordPad.setAttribute("aria-label", `${chord?.name ?? "Empty chord"}, ${step.chordPad.dataset.chordStep}`);
  }

  function updateBassNotes() {
    // Carry the last chord across the loop boundary until the next chord arrives.
    let root;
    for (const { degree } of steps) {
      if (degree !== undefined) root = chords[degree].notes[0];
    }
    steps.forEach((step, index) => {
      if (step.degree !== undefined) root = chords[step.degree].notes[0];
      const beat = index % bassDegrees.length;
      step.bassNote = (root ?? chords[bassDegrees[beat]].notes[0]) - 12;
      if (root === undefined && beat === 5) step.bassNote -= 12;
    });
  }

  function updateChords() {
    stopPreview();
    chords = chordsInKey(key.value, sevenths.getAttribute("aria-pressed") === "true");
    chordChoices.forEach((pad, index) => {
      pad.querySelector("[data-degree]").textContent = chords[index].degree;
      pad.querySelector("[data-chord-name]").textContent = chords[index].name;
    });
    steps.forEach(updateChordPad);
    updateBassNotes();
  }

  function draw() {
    while (scheduled.length && scheduled[0].time <= context.currentTime) {
      highlight(scheduled.shift().step);
    }
    frame = requestAnimationFrame(draw);
  }

  function schedule() {
    // Keep one short window queued on the audio clock so timer jitter stays inaudible.
    const now = context.currentTime;
    nextTime = Math.max(nextTime, now);
    while (nextTime < now + 0.1) {
      const { pads, degree, bassNote } = steps[nextStep];
      for (const { voice, pad } of pads) {
        if (pad.getAttribute("aria-pressed") === "true") {
          voice(context, output, noise, nextTime, bassNote);
        }
      }
      if (degree !== undefined) {
        soundChord(context, output, chords[degree].notes, nextTime, stepLength * 2);
      }
      scheduled.push({ step: nextStep, time: nextTime });
      nextStep = (nextStep + 1) % steps.length;
      nextTime += stepLength;
    }
  }

  function stop() {
    clearInterval(timer);
    cancelAnimationFrame(frame);
    output?.disconnect();
    output = undefined;
    scheduled.length = 0;
    highlight(-1);
    play.textContent = "Play";
  }

  play.disabled = false;
  play.addEventListener("click", async () => {
    if (output) {
      stop();
      return;
    }

    play.disabled = true;
    status.textContent = "";
    try {
      await startAudio();
      noise ??= createNoise(context);
      output = context.createGain();
      output.gain.value = 0.38;
      output.connect(context.destination);
      nextStep = 0;
      nextTime = context.currentTime + 0.03;
      schedule();
      timer = setInterval(schedule, 25);
      frame = requestAnimationFrame(draw);
      play.textContent = "Stop";
    } catch {
      stop();
      status.textContent = "Couldn’t start audio. Press Play to try again.";
    } finally {
      play.disabled = false;
    }
  });

  updateChords();
  key.disabled = false;
  key.addEventListener("change", updateChords);
  sevenths.disabled = false;
  sevenths.addEventListener("click", () => {
    sevenths.setAttribute("aria-pressed", sevenths.getAttribute("aria-pressed") !== "true");
    updateChords();
  });

  chordChoices.forEach((pad, index) => {
    pad.disabled = false;
    pad.addEventListener("click", async () => {
      chordChoices[selectedDegree].setAttribute("aria-pressed", "false");
      selectedDegree = index;
      pad.setAttribute("aria-pressed", "true");
      const chord = chords[index];

      try {
        await startAudio();
        if (selectedDegree !== index || chords[index] !== chord) return;
        stopPreview();
        preview = soundChord(context, context.destination, chord.notes, context.currentTime, 0.8);
        status.textContent = "";
      } catch {
        status.textContent = "Couldn’t start audio. Press a chord to try again.";
      }
    });
  });

  for (const step of steps) {
    step.chordPad.disabled = false;
    step.chordPad.addEventListener("click", () => {
      step.degree = step.degree === selectedDegree ? undefined : selectedDegree;
      updateChordPad(step);
      updateBassNotes();
    });

    for (const { pad } of step.pads) {
      pad.disabled = false;
      pad.addEventListener("click", () => {
        pad.setAttribute("aria-pressed", pad.getAttribute("aria-pressed") !== "true");
      });
    }
  }
}

const sequencers = document.querySelectorAll("[data-sequencer]");
sequencers.forEach(setupSequencer);

document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.repeat || event.isComposing ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !/^[1-7]$/.test(event.key)) return;

  const focused = document.activeElement;
  if (focused?.isContentEditable || focused?.matches("input, select, textarea")) return;

  const sequencer = focused?.closest("[data-sequencer]") ?? sequencers[0];
  const pad = sequencer?.querySelector(`[data-chord][aria-keyshortcuts="${event.key}"]`);
  if (!pad || pad.disabled) return;

  event.preventDefault();
  pad.click();
});
