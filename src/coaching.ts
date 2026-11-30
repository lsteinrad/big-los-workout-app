/** Audio is supplementary; the current cue is always rendered as text. */
export class Coach {
  private context: AudioContext | null = null;
  muted = false;

  constructor(private readonly onUnavailable: () => void) {}

  unlock(): void {
    try {
      this.context ??= new AudioContext();
      void this.context.resume().catch(() => this.onUnavailable());
    } catch {
      this.onUnavailable();
    }
  }

  say(text: string): void {
    if (this.muted) return;
    if (!('speechSynthesis' in window)) { this.onUnavailable(); return; }
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    } catch {
      this.onUnavailable();
    }
  }

  beep(): void {
    if (this.muted || !this.context || this.context.state !== 'running') return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.06, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.12);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + 0.12);
  }

  cancel(): void {
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {
      this.onUnavailable();
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.cancel();
  }
}
