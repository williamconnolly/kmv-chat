import { useState } from "react";
import { catalog, type Build, type SlotId } from "./catalog";

export default function App() {
  const [build, setBuild] = useState<Build>({});
  const [shareStatus, setShareStatus] = useState("");

  const selectedParts = catalog.map((slot) =>
    slot.parts.find((part) => part.sku === build[slot.id]),
  );
  const selectedCount = selectedParts.filter(Boolean).length;
  const isComplete = selectedCount === catalog.length;

  function selectPart(slot: SlotId, sku: string) {
    setBuild((current) => ({ ...current, [slot]: sku || undefined }));
    setShareStatus("");
  }

  function resetBuild() {
    setBuild({});
    setShareStatus("");
  }

  function shareBuild() {
    // Exercise: encode the current build and copy its share URL.
    setShareStatus("Share links are not implemented yet.");
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <span className="brand-mark" aria-hidden="true" />
          PC Build Picker
        </div>
      </header>

      <main className="workspace">
        <div className="page-heading">
          <h1>Configure your PC</h1>
          <p>Choose one part for each slot to complete your build.</p>
        </div>

        <div className="build-layout">
          <section className="panel" aria-labelledby="parts-heading">
            <div className="panel-header">
              <h2 id="parts-heading">Components</h2>
              <button
                className="reset-button"
                type="button"
                disabled={selectedCount === 0}
                onClick={resetBuild}
              >
                Reset build
              </button>
            </div>

            <div className="part-list">
              {catalog.map((slot) => (
                <div className="part-row" key={slot.id}>
                  <label htmlFor={slot.id}>{slot.label}</label>
                  <select
                    id={slot.id}
                    value={build[slot.id] ?? ""}
                    onChange={(event) => selectPart(slot.id, event.target.value)}
                  >
                    <option value="">Select a part</option>
                    {slot.parts.map((part) => (
                      <option key={part.sku} value={part.sku}>
                        {part.name}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>

          <section className="panel summary" aria-labelledby="summary-heading">
            <div className="panel-header">
              <h2 id="summary-heading">Build summary</h2>
              <span className="selection-count">
                {selectedCount} of {catalog.length} selected
              </span>
            </div>

            <dl className="summary-list">
              {catalog.map((slot, index) => (
                <div key={slot.id}>
                  <dt>{slot.label}</dt>
                  <dd className={selectedParts[index] ? undefined : "empty-part"}>
                    {selectedParts[index]?.name ?? "—"}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="share-actions">
              <button
                className="share-button"
                type="button"
                disabled={!isComplete}
                onClick={shareBuild}
              >
                Copy share link
              </button>
              <p className="share-status" role="status">
                {shareStatus || (!isComplete && "Select all parts to share your build.")}
              </p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
