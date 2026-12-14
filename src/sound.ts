export function voice(enabled: boolean, signal: AbortSignal) {
  let audio: AudioContext | undefined,
    last = -1;
  function unlock(e: Event) {
    if (!enabled || !e.isTrusted) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") void audio.resume().catch(() => {});
    } catch {}
  }
  for (const name of ["click", "keydown", "pointerup"])
    window.addEventListener(name, unlock, { signal, capture: true });
  signal.addEventListener("abort", () => {
    void audio?.close().catch(() => {});
  });
  function laugh() {
    const ctx = audio;
    if (!enabled || !ctx || ctx.currentTime - last < 1) return;
    last = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = last + i * 0.255;
      const tone = ctx.createOscillator();
      tone.type = "sawtooth";
      tone.frequency.setValueAtTime(115, t);
      tone.frequency.linearRampToValueAtTime(154 - i * 9, t + 0.06);
      tone.frequency.linearRampToValueAtTime(90, t + 0.22);
      // Shape each breath into an open vowel.
      for (const hz of [480, 850, 2350]) {
        const filter = ctx.createBiquadFilter(),
          gain = ctx.createGain();
        filter.type = "bandpass";
        filter.frequency.value = hz;
        filter.Q.value = 6;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(hz > 1000 ? 0.035 : 0.2, t + 0.045);
        gain.gain.linearRampToValueAtTime(0, t + 0.22);
        tone.connect(filter).connect(gain).connect(ctx.destination);
      }
      tone.start(t);
      tone.stop(t + 0.23);
    }
  }
  return {
    laugh,
    toggle(e: Event) {
      enabled = !enabled;
      if (enabled) {
        unlock(e);
        laugh();
      } else {
        void audio?.close().catch(() => {});
        audio = undefined;
        last = -1;
      }
      return enabled;
    },
  };
}
