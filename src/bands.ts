import type { BandConfiguration } from './engine';
import type { ExerciseId } from './program';

function bandKind(id: ExerciseId): 'loopBand' | 'longBand' | null {
  return id === 'hip-abductions' ? 'loopBand'
    : ['band-curls', 'band-chest-press', 'band-rows', 'lateral-raises', 'band-pull-aparts'].includes(id) ? 'longBand'
      : null;
}

export function bandLabel(id: ExerciseId, configuration: BandConfiguration | null): string | null {
  const kind = bandKind(id);
  if (!kind) return null;
  const color = configuration?.[kind];
  return color ? `${kind === 'loopBand' ? 'Loop' : 'Long'} band: ${color}` : 'No band selected; use no band or skip';
}

export function bandGuidance(id: ExerciseId, configuration: BandConfiguration | null): string | null {
  const kind = bandKind(id);
  if (!kind) return null;
  const bandType = kind === 'loopBand' ? 'loop' : 'long';
  const color = configuration?.[kind];
  if (!configuration || !color) return `No ${bandType} band color selected. Choose a compatible band using your manufacturer's guidance; otherwise perform the movement without a band or skip it.`;
  return `Use your selected ${bandType} band: ${color} (${configuration.manufacturer}). ${id === 'lateral-raises' ? 'For lateral raises, use a light band or empty hands. ' : ''}If it feels too hard or affects breathing or form, use less resistance, remove it or skip the movement.`;
}
