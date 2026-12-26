const BUILD_KEY = "tk_app_build_version";

export const LATEST_BUILD = {
  version: "2026.12.26",
  label: "v2.0 — 2026 Wrapped",
  released: "26 December 2026",
  notes: [
    "Year in review with your busiest month, top artist and style",
    "Update App control so you choose when to move to a new build",
    "Faster event feed and refreshed Ticketek catalogue",
  ],
};

const PREVIOUS_BUILD = {
  version: "2026.12.01",
  label: "v1.9 — Events refresh",
};

export function getInstalledBuild() {
  const stored = localStorage.getItem(BUILD_KEY);
  if (stored === LATEST_BUILD.version) return LATEST_BUILD;
  return PREVIOUS_BUILD;
}

export function installLatestBuild() {
  localStorage.setItem(BUILD_KEY, LATEST_BUILD.version);
}

export function stayOnCurrentBuild() {
  localStorage.setItem(BUILD_KEY, getInstalledBuild().version);
}

export function isUpToDate() {
  return getInstalledBuild().version === LATEST_BUILD.version;
}