/** Audio is supplementary; the current cue is always rendered as text. */
export class Coach {
  muted = false;

  constructor(private readonly onUnavailable: () => void) {}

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
