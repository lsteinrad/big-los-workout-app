import { useState, type FormEvent } from 'react';
import { BAND_COLORS, validateBandConfiguration, type BandColor, type BandConfiguration as Configuration } from '../engine';

export function BandConfiguration({ initial, onSave, onClear }: {
  initial: Configuration | null;
  onSave: (value: Configuration) => Promise<void>;
  onClear: () => Promise<void>;
}) {
  const [manufacturer, setManufacturer] = useState(initial?.manufacturer ?? '');
  const [longBand, setLongBand] = useState<BandColor | null>(initial?.longBand ?? null);
  const [loopBand, setLoopBand] = useState<BandColor | null>(initial?.loopBand ?? null);
  const [verified, setVerified] = useState(Boolean(initial));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const colorValue = (value: string) => BAND_COLORS.find(color => color === value) ?? null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!verified) { setMessage('Confirm the colors against the manufacturer’s information before saving.'); return; }
    let configuration: Configuration;
    try { configuration = validateBandConfiguration({ manufacturer, longBand, loopBand }); }
    catch { setMessage('Enter the manufacturer and at least one compatible band.'); return; }
    setBusy(true);
    try { await onSave(configuration); setMessage('Band guidance saved on this device.'); }
    catch (error) { setMessage(`Could not save band guidance: ${String(error)}`); }
    finally { setBusy(false); }
  }

  return <form onSubmit={event => void submit(event)}>
    <p>Colors are not standardized. Check your manufacturer’s information and choose a compatible band you can move with smoothly while breathing and speaking comfortably. If your current band is too easy, you can select another compatible color. Leave unknown types unselected. This does not establish medical clearance.</p>
    <fieldset disabled={busy}>
      <label>Band manufacturer <input maxLength={200} value={manufacturer} onChange={event => { setManufacturer(event.target.value); setVerified(false); }} /></label>
      <label>Selected long band
        <select value={longBand ?? ''} onChange={event => { setLongBand(colorValue(event.target.value)); setVerified(false); }}>
          <option value="">Not selected</option>{BAND_COLORS.map(color => <option key={color} value={color}>{color}</option>)}
        </select>
      </label>
      <label>Selected loop band
        <select value={loopBand ?? ''} onChange={event => { setLoopBand(colorValue(event.target.value)); setVerified(false); }}>
          <option value="">Not selected</option>{BAND_COLORS.map(color => <option key={color} value={color}>{color}</option>)}
        </select>
      </label>
      <label><input type="checkbox" checked={verified} onChange={event => setVerified(event.target.checked)} /> I checked the selected colors against the manufacturer’s resistance information.</label>
      <div className="actions"><button type="submit" className="button-secondary">Save band guidance</button>
        {initial && <button type="button" className="button-secondary" onClick={() => {
          setBusy(true);
          void onClear().catch((error: unknown) => setMessage(`Could not delete band guidance: ${String(error)}`)).finally(() => setBusy(false));
        }}>Delete band guidance</button>}
      </div>
    </fieldset>
    {message && <p role="status">{message}</p>}
  </form>;
}
