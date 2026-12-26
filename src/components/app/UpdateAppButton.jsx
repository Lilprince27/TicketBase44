import { useState } from "react";
import { ArrowUpCircle } from "lucide-react";
import { LATEST_BUILD, getInstalledBuild, installLatestBuild, stayOnCurrentBuild } from "@/lib/appBuild";

export default function UpdateAppButton() {
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(getInstalledBuild());

  const upToDate = installed.version === LATEST_BUILD.version;

  const updateNow = () => {
    installLatestBuild();
    window.location.reload();
  };

  const stay = () => {
    stayOnCurrentBuild();
    setInstalled(getInstalledBuild());
    setOpen(false);
  };

  return (
    <>
      <button
        onClick={() => { setInstalled(getInstalledBuild()); setOpen(true); }}
        className="w-full py-4 rounded-lg font-bold text-base border-2 cursor-pointer mb-3 flex items-center justify-center gap-2"
        style={{ color: "#003057", borderColor: "#003057", background: "white" }}
      >
        <ArrowUpCircle size={18} />
        Update App
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center px-0 sm:px-6"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-[500px] rounded-t-2xl sm:rounded-2xl overflow-hidden"
            style={{ backgroundColor: "#101010", maxHeight: "88vh", display: "flex", flexDirection: "column" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-5 pb-3 flex items-start justify-between flex-shrink-0">
              <div>
                <h3 className="text-white text-xl font-bold">Update App</h3>
                <p className="text-gray-400 text-sm mt-1">Push new changes &amp; synchronize app release</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center border-none cursor-pointer text-gray-300 text-lg"
                style={{ backgroundColor: "#1e1e1e" }}
              >
                ×
              </button>
            </div>

            <div className="px-5 pb-4 overflow-y-auto" style={{ flex: 1 }}>
              <div className="flex items-center justify-between py-3 border-b border-white/10">
                <span className="text-gray-400 text-sm">On this device</span>
                <span className="text-white text-sm font-semibold">{installed.label}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-white/10">
                <span className="text-gray-400 text-sm">Target build</span>
                <span className="text-white text-sm font-semibold">{LATEST_BUILD.label}</span>
              </div>

              <div
                className="mt-4 px-4 py-3 rounded-lg flex items-center gap-2"
                style={{
                  backgroundColor: upToDate ? "#10301f" : "#332510",
                  borderLeft: `3px solid ${upToDate ? "#4ade80" : "#f5c453"}`,
                }}
              >
                <span className="text-sm font-semibold" style={{ color: upToDate ? "#7fe0a4" : "#f5c453" }}>
                  Status:
                </span>
                <span className="text-sm" style={{ color: upToDate ? "#7fe0a4" : "#f5c453" }}>
                  {upToDate ? "All users synchronized on current build" : "A newer build is available"}
                </span>
              </div>

              <div
                className="mt-4 px-4 py-4 rounded-lg text-sm leading-relaxed"
                style={{ backgroundColor: upToDate ? "#0f2a1c" : "#1a1a1a", color: upToDate ? "#9fe8bd" : "#d1d5db" }}
              >
                {upToDate
                  ? `Up to date (${installed.label}) — your device is currently running the latest build. All users are on the same version.`
                  : `A new build (${LATEST_BUILD.label}) is ready, released ${LATEST_BUILD.released}. Update to get the latest changes, or stay on ${installed.label} for now.`}
              </div>

              {!upToDate && (
                <div className="mt-4">
                  <p className="text-gray-400 text-xs uppercase tracking-wide mb-2">What's new</p>
                  <ul className="space-y-1.5">
                    {LATEST_BUILD.notes.map((note) => (
                      <li key={note} className="text-gray-300 text-sm flex gap-2">
                        <span style={{ color: "#4ade80" }}>•</span>
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="px-5 pt-3 pb-4 flex-shrink-0 border-t border-white/10 space-y-2">
              {upToDate ? (
                <button
                  onClick={() => setOpen(false)}
                  className="w-full py-3.5 rounded-xl font-bold text-base border-none cursor-pointer"
                  style={{ backgroundColor: "#ffffff", color: "#111111" }}
                >
                  Done
                </button>
              ) : (
                <>
                  <button
                    onClick={updateNow}
                    className="w-full py-3.5 rounded-xl font-bold text-base border-none cursor-pointer"
                    style={{ backgroundColor: "#ffffff", color: "#111111" }}
                  >
                    Update to latest
                  </button>
                  <button
                    onClick={stay}
                    className="w-full py-3.5 rounded-xl font-bold text-base cursor-pointer bg-transparent"
                    style={{ border: "1px solid #3a3a3a", color: "#ffffff" }}
                  >
                    Stay on current build
                  </button>
                </>
              )}
              <p className="text-center text-gray-500 text-xs pt-1">
                {upToDate ? "Instant deployment active" : `You can update any time from Settings`}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}