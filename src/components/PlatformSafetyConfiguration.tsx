import { useState, type FormEvent } from "react";
import {
  validatePlatformSafetyConfiguration,
  type PlatformSafetyConfiguration as Configuration,
} from "../engine/storage";

export interface PlatformSafetyConfigurationProps {
  /** Initial values at mount; the host loads them from local storage. */
  initialConfiguration: Configuration | null;
  /** Persist locally only; reject on failure. No platform activation is implied. */
  onSave: (configuration: Configuration) => Promise<void>;
  onClear: () => Promise<void>;
}

export function PlatformSafetyConfiguration({
  initialConfiguration, onSave, onClear,
}: PlatformSafetyConfigurationProps) {
  const [manufacturer, setManufacturer] = useState(initialConfiguration?.manufacturer ?? "");
  const [model, setModel] = useState(initialConfiguration?.model ?? "");
  const [userWeight, setUserWeight] = useState(initialConfiguration?.userWeight.toString() ?? "");
  const [ratedCapacity, setRatedCapacity] = useState(initialConfiguration?.ratedCapacity.toString() ?? "");
  const [weightUnit, setWeightUnit] = useState<"kg" | "lb">(initialConfiguration?.weightUnit ?? "kg");
  const [manualSource, setManualSource] = useState(initialConfiguration?.manualSource ?? "");
  const [manufacturerLimits, setManufacturerLimits] = useState(initialConfiguration?.manufacturerLimits ?? "");
  const [manualReviewed, setManualReviewed] = useState(initialConfiguration?.manualReviewed ?? false);
  const [clinicianClearance, setClinicianClearance] = useState(initialConfiguration?.clinicianClearance ?? false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    let configuration: Configuration;
    try {
      configuration = validatePlatformSafetyConfiguration({
        manufacturer, model, userWeight: Number(userWeight), ratedCapacity: Number(ratedCapacity),
        weightUnit, manualSource, manufacturerLimits, manualReviewed, clinicianClearance,
      });
    } catch {
      setMessage("Enter all required fields and positive, finite weights.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await onSave(configuration);
      setMessage("Configuration saved. The platform remains unavailable.");
    } catch (error) {
      setMessage(`Could not save the configuration: ${String(error)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="platform-safety-heading">
      <h2 id="platform-safety-heading">Vibration platform configuration</h2>
      <p role="status">
        Platform unavailable: device-specific information has not been independently verified.
        Saving these user-reported details does not enable the platform or establish safety or clearance.
      </p>
      <p>Enter details from the specific device manual. Backups containing this information are unencrypted.</p>
      {Number(userWeight) > 0 && Number(ratedCapacity) > 0 && Number(userWeight) > Number(ratedCapacity) &&
        <p role="alert">The entered weight exceeds the entered device capacity. Do not use the platform.</p>}
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <label>Manufacturer <input required maxLength={200} value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} /></label>
          <label>Model <input required maxLength={200} value={model} onChange={(e) => setModel(e.target.value)} /></label>
          <label>Actual user weight <input required type="number" min="0" step="any" value={userWeight} onChange={(e) => setUserWeight(e.target.value)} /></label>
          <label>Device rated capacity <input required type="number" min="0" step="any" value={ratedCapacity} onChange={(e) => setRatedCapacity(e.target.value)} /></label>
          <label>Unit for both weights
            <select value={weightUnit} onChange={(e) => {
              if (e.target.value !== "kg" && e.target.value !== "lb") return;
              setWeightUnit(e.target.value);
              setUserWeight("");
              setRatedCapacity("");
            }}>
              <option value="kg">kg</option><option value="lb">lb</option>
            </select>
          </label>
          <label>Manual source (identify the manual, edition, or URL)
            <input required maxLength={1000} value={manualSource} onChange={(e) => setManualSource(e.target.value)} />
          </label>
          <label>Manufacturer limits from that manual (include units; state if unspecified)
            <textarea required maxLength={4000} value={manufacturerLimits} onChange={(e) => setManufacturerLimits(e.target.value)} />
          </label>
          <label><input type="checkbox" checked={manualReviewed} onChange={(e) => setManualReviewed(e.target.checked)} /> I attest that I reviewed this device's manual.</label>
          <label><input type="checkbox" checked={clinicianClearance} onChange={(e) => setClinicianClearance(e.target.checked)} /> I attest that a clinician cleared me to use this device.</label>
          <button className="button-secondary" type="submit">{busy ? "Saving…" : "Save configuration"}</button>
          {initialConfiguration && <button className="button-secondary" type="button" onClick={() => {
            setBusy(true);
            void onClear().catch((error: unknown) => setMessage(`Could not delete the configuration: ${String(error)}`)).finally(() => setBusy(false));
          }}>Delete saved configuration</button>}
        </fieldset>
      </form>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
