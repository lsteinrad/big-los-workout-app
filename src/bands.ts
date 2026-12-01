import type { BandConfiguration } from './engine';
import type { ExerciseId } from './program';

export function bandGuidance(id: ExerciseId, configuration: BandConfiguration | null): string | null {
  const kind = id === 'hip-abductions' ? 'loopBand'
    : ['band-curls', 'band-chest-press', 'band-rows', 'lateral-raises', 'band-pull-aparts'].includes(id) ? 'longBand'
      : null;
  if (!kind) return null;
  const bandType = kind === 'loopBand' ? 'loop' : 'long';
  const color = configuration?.[kind];
  if (!configuration || !color) return `No ${bandType} band color verified. Use only a compatible, manufacturer-identified lightest band; otherwise perform the movement without a band or skip it.`;
  return `Use your verified lightest ${bandType} band: ${color} (${configuration.manufacturer}). If it feels too hard or affects breathing or form, remove it or skip the movement.`;
}
