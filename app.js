const BASE_VERSION = "1.0.0";
const EXPECTED_PASS_HASH = "65261078d3f439ad491d57d24d2c307513796027592ecc6b8b09ff5170c503b7";
const $ = (id) => document.getElementById(id);

async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function unlockBuilder() {
  const entered = $("passcode-input").value.trim();
  const authMsg = $("auth-message");
  if (!entered) {
    authMsg.textContent = "Enter the passcode first.";
    return;
  }
  const hash = await sha256Hex(entered);
  if (hash === EXPECTED_PASS_HASH) {
    sessionStorage.setItem("micropal_auth", "1");
    $("auth-gate").hidden = true;
    $("manifest-form").hidden = false;
    $("passcode-input").value = "";
  } else {
    authMsg.textContent = "Incorrect passcode.";
  }
}

$("unlock-builder").addEventListener("click", unlockBuilder);
$("passcode-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    unlockBuilder();
  }
});

if (sessionStorage.getItem("micropal_auth") === "1") {
  $("auth-gate").hidden = true;
  $("manifest-form").hidden = false;
}

const compareVersions = (a, b) => {
  const aa = String(a || "0.0.0").replace(/^v/i, "").split(".").map((n) => Number.parseInt(n, 10) || 0);
  const bb = String(b || "0.0.0").replace(/^v/i, "").split(".").map((n) => Number.parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) { if ((aa[i] || 0) > (bb[i] || 0)) return 1; if ((aa[i] || 0) < (bb[i] || 0)) return -1; }
  return 0;
};
const manifestToObject = () => ({
  product: "MicroPal",
  version: $("version-input").value.trim(),
  title: $("title-input").value.trim(),
  firmware_url: $("url-input").value.trim(),
  md5: $("md5-input").value.trim().toLowerCase(),
  notes: $("notes-input").value.trim(),
  published: new Date().toISOString().slice(0, 10)
});
function isValidManifest(m) {
  if (!/^\d+\.\d+\.\d+$/.test(m.version)) return "Version must be in x.y.z format, for example 1.0.1.";
  if (!m.title) return "Enter a release title.";
  if (!/^https:\/\//i.test(m.firmware_url) || !m.firmware_url.toLowerCase().includes(".bin")) return "Enter a direct HTTPS link to your MicroPal .bin firmware file.";
  if (m.md5 && !/^[a-f0-9]{32}$/.test(m.md5)) return "MD5 must be exactly 32 hexadecimal characters, or leave it empty.";
  if (!m.notes) return "Add short release notes.";
  return "";
}
function downloadManifest(m) {
  const blob = new Blob([JSON.stringify(m, null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "manifest.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function loadPublishedManifest() {
  const status = $("release-status");
  status.textContent = "Checking"; status.classList.remove("warning");
  try {
    const response = await fetch(`./manifest.json?refresh=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const m = await response.json();
    if (!m.version || !m.title) throw new Error("Manifest is missing release information.");
    $("release-title").textContent = m.title;
    $("release-version").textContent = `v${m.version}`;
    $("release-date").textContent = m.published ? `Published ${m.published}` : "Release date not set";
    $("release-notes").textContent = m.notes || "No release notes were added.";
    const newer = compareVersions(m.version, BASE_VERSION) > 0;
    status.textContent = newer ? "Update published" : "Base version";
    status.classList.toggle("warning", !newer);
    const firmware = $("download-firmware");
    if (m.firmware_url && /^https:\/\//i.test(m.firmware_url) && !m.firmware_url.includes("YOUR_GITHUB_USERNAME")) {
      firmware.href = m.firmware_url; firmware.textContent = "Download firmware"; firmware.classList.remove("disabled"); firmware.removeAttribute("aria-disabled");
    } else {
      firmware.href = "#"; firmware.textContent = "Firmware not published"; firmware.classList.add("disabled"); firmware.setAttribute("aria-disabled", "true");
    }
    $("manifest-message").textContent = newer ? "A release newer than the base firmware is listed. On MicroPal, open Settings → OS Updates." : `No release newer than the base firmware (${BASE_VERSION}) has been published yet.`;
  } catch (error) {
    status.textContent = "Manifest unavailable"; status.classList.add("warning");
    $("release-title").textContent = "No release manifest found";
    $("release-version").textContent = "—";
    $("release-date").textContent = "Publish manifest.json to GitHub Pages";
    $("release-notes").textContent = "Upload the supplied website files to your public GitHub repository and enable GitHub Pages.";
    $("manifest-message").textContent = `Could not read manifest.json: ${error.message}`;
  }
}
$("refresh-release").addEventListener("click", loadPublishedManifest);
$("manifest-form").addEventListener("submit", (event) => {
  event.preventDefault(); const m = manifestToObject(); const error = isValidManifest(m);
  if (error) { $("builder-message").textContent = error; return; }
  downloadManifest(m); $("builder-message").textContent = "manifest.json downloaded. Replace the file in your GitHub repository, then wait for Pages to publish it.";
});
$("preview-manifest").addEventListener("click", () => {
  const m = manifestToObject(); const error = isValidManifest(m);
  $("builder-message").textContent = error || "Preview of the manifest that will be downloaded:";
  $("json-preview").textContent = JSON.stringify(m, null, 2);
  $("json-preview").hidden = false;
});
$("year").textContent = new Date().getFullYear();
loadPublishedManifest();
