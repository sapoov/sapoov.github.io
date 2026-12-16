const letters = "CDEFGAB";
const naturalPitches = [0, 2, 4, 5, 7, 9, 11];
const scales = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
};
const degrees = ["I", "II", "III", "IV", "V", "VI", "VII"];
const compactSuffixes = { maj7: "Δ7", "m7♭5": "ø7" };

export function chordsInKey(key, sevenths = false) {
  const [tonic, mode] = key.split(" ");
  const tonicLetter = letters.indexOf(tonic[0]);
  const accidental = { "♭": -1, "♯": 1 }[tonic[1]] ?? 0;
  const tonicPitch = (naturalPitches[tonicLetter] + accidental + 12) % 12;
  const scale = scales[mode];
  const notes = [...scale, ...scale.map((pitch) => pitch + 12)];

  return scale.map((pitch, index) => {
    const chord = [pitch, notes[index + 2], notes[index + 4]];
    const minor = chord[1] - pitch === 3;
    const diminished = chord[2] - pitch === 6;
    const letter = (tonicLetter + index) % letters.length;
    const alteration = (tonicPitch + pitch - naturalPitches[letter] + 18) % 12 - 6;
    const spelling = letters[letter] + ({ "-1": "♭", 1: "♯" }[alteration] ?? "");
    let suffix = diminished ? "°" : minor ? "m" : "";

    if (sevenths) {
      const seventh = notes[index + 6];
      chord.push(seventh);
      if (diminished) suffix = "m7♭5";
      else if (minor) suffix = "m7";
      else suffix = seventh - pitch === 11 ? "maj7" : "7";
    }

    const name = spelling + suffix;

    return {
      degree: (minor ? degrees[index].toLowerCase() : degrees[index]) + (diminished ? (sevenths ? "ø" : "°") : ""),
      name,
      stepName: sevenths ? `${spelling}\n${compactSuffixes[suffix] ?? suffix}` : name,
      notes: chord.map((note) => 48 + tonicPitch + note),
    };
  });
}

export function noteFrequency(note) {
  return 440 * 2 ** ((note - 69) / 12);
}

export function soundChord(context, output, notes, start, duration) {
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(0.002, start);
  envelope.gain.exponentialRampToValueAtTime(0.075, start + 0.025);
  envelope.gain.exponentialRampToValueAtTime(0.001, start + duration);
  envelope.connect(output);

  for (const note of notes) {
    const oscillator = context.createOscillator();
    oscillator.type = "square";
    oscillator.frequency.value = noteFrequency(note);
    oscillator.connect(envelope);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  return envelope;
}

