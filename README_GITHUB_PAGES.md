# MicroPal OS Update Center — GitHub Pages setup

This folder is a static website. It needs no paid hosting, backend, database, Node.js, or build step.

## A. Publish the website

1. Sign in to GitHub and create a **public** repository named `MicroPal-Updates`.
2. Upload these files to the repository root: `index.html`, `styles.css`, `app.js`, and `manifest.json`.
3. Also upload the `firmware` folder. Later you will put `MicroPal.bin` inside it.
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch `main` and folder `/(root)`, then Save.
7. Wait for GitHub Pages to publish the page. Its address will look like:

   `https://YOUR_GITHUB_USERNAME.github.io/MicroPal-Updates/`

   The manifest address will be:

   `https://YOUR_GITHUB_USERNAME.github.io/MicroPal-Updates/manifest.json`

8. Send the complete manifest address to the assistant so it can be inserted into your MicroPal firmware. Until that URL is added, the device will show that the update site is not configured.

## B. Build and upload firmware for a release

1. Open the exact MicroPal `.ino` version you want to release in Arduino IDE.
2. Select the same ESP8266 NodeMCU board and flash settings used by the installed device.
3. Choose **Sketch → Export Compiled Binary**.
4. Find the application `.bin` file. Do not upload the `.elf` file.
5. Rename the application binary to `MicroPal.bin`.
6. Upload/commit it to the repository at `firmware/MicroPal.bin`.
7. Use the direct raw URL in the manifest:

   `https://raw.githubusercontent.com/YOUR_GITHUB_USERNAME/MicroPal-Updates/main/firmware/MicroPal.bin`

8. Keep the firmware layout/flash size compatible with the firmware already installed on the device. Do not publish an image larger than the ESP8266's available OTA application space.

## C. Publish a new release

1. Open the published update website.
2. Use **Prepare a new release**.
3. Enter a version greater than the firmware's current version. Use `x.y.z`, for example `1.0.1`.
4. Enter a release title and direct HTTPS `.bin` URL.
5. Add release notes. They appear in the MicroPal OLED Details screen.
6. (Optional) Add the 32-character MD5 checksum for the `.bin` file. The ESP8266 updater checks it if supplied. MD5 is a transfer-integrity check, not a cryptographic signature.
7. Click **Download manifest.json**.
8. Replace the repository's root `manifest.json` with the downloaded file and commit/push it.
9. When GitHub Pages publishes the changed manifest, MicroPal can see the new version from Settings → OS Updates → Refresh.

## D. How the device menu works

- **Update available:** Details / Update / Back.
- **No update (or a check error):** a message card plus Refresh / Back.
- A single short button press moves the selection; a long press selects it.
- Details pages use short press to advance and long press to return.
- Installation is never automatic. The user must select Update.

## Important OTA safety

- Keep the device powered during installation. Do not remove the battery, press Reset, or switch it off while writing firmware.
- Use only your own trusted public repository and HTTPS addresses.
- The ESP8266 updater uses HTTPS but this example sets BearSSL `setInsecure()` to avoid certificate-management problems on a tiny device. Therefore server identity is not certificate-verified. Use the update feature only with a trusted network and trusted repository. The optional MD5 checks for corruption but does not make an untrusted source safe.
- A failed OTA update can leave the device requiring USB re-flashing. Keep a known-good USB programming setup available.
- The GitHub Pages website cannot upload files to GitHub by itself. It downloads a manifest file for you to commit to your repository; this keeps the site static and avoids storing a GitHub access token in a public webpage.

## E. Firmware URL placeholder

In `MicroPal_10_OS_Updates.ino`, find:

`UPDATE_MANIFEST_URL`

After GitHub Pages is live, replace its placeholder with your real full `manifest.json` URL, compile and USB-flash that firmware once. Later releases can be installed through OS Updates.

## Files

- `index.html` — website content and release builder form.
- `styles.css` — responsive styling.
- `app.js` — loads the public manifest and downloads release manifests.
- `manifest.json` — current release information read by the device.
- `firmware/` — upload the compiled `MicroPal.bin` here.
