BIRTHDAY PREMIUM P2 — ADVANCED
Birthday date is STATIC: Friday, 1 January 2027 (never uses the phone's clock).

FILES
  index.html · style.css · script.js          original surprise (bugs fixed, see below)
  advanced.css · advanced.js                  NEW advanced layer
  service-worker.js · manifest.json · vercel.json   PWA / hosting
  assets/ (mp3 + images) · icons/ · og-image.jpg · offline.html

RUN LOCALLY
  Open the folder in VS Code -> Live Server -> http://localhost (not file://).
  Open  /index.html?name=Jyoti  to change the name shown everywhere.

DEPLOY (GitHub Pages / Vercel) — upload the COMPLETE folder (assets/ included).
  After deploying, in index.html change og:image / twitter:image from
  "og-image.jpg" to the full URL, e.g. https://YOUR-SITE/og-image.jpg
  so WhatsApp shows the birthday card preview.
  Every time you change any file: bump VERSION in service-worker.js
  (birthday-p2-v4 -> v5) so phones refresh their offline copy.

STATIC DATE  (script.js -> BIRTHDAY)
  Change the date in ONE place: the BIRTHDAY constant at the top of script.js
  (startsAt, en, hi, hiShort, enShort). Everything else reads from it:
  intro screen, countdown, wish card, share text, finale badge.

NEW IN P2
  * Countdown to 1 Jan 2027 (midnight IST) on the welcome screen. On the day it
    switches to "आज वो दिन है!", afterwards to a "memories" line. Finale shows
    days to the next birthday.
  * Live starfield: twinkling stars, shooting stars, rising hearts, parallax on
    mouse / phone tilt. Pauses when the tab is hidden; calmer on low-end phones.
  * Fireworks 2.0: rockets with trails, heart-shaped / ring / willow / peony bursts.
    Laptop keys:  M = music,  F = fireworks,  H = heart burst.
  * Wish Card Maker (new screen after the garden): write a 2027 wish, pick a colour,
    toggle photo, then Save PNG or Share to WhatsApp/Instagram status.
  * Sparkle trail under finger/cursor, 3D tilt on cards (mouse), shimmering name,
    haptic taps, screen stays awake during the surprise (Wake Lock).
  * PWA that really installs: manifest link + PNG icons + maskable icon + iOS
    apple-touch-icon + "Install app" button. Works offline after first visit.
  * iOS-safe offline audio (service worker answers byte-Range requests).
  * Images shrunk: card art 2.7 MB -> 0.2 MB, overlay 1.5 MB -> 0.5 MB (WebP).
  * Accessibility: visible keyboard focus, reduced-motion respected everywhere.

BUGS FIXED (were in P1)
  * "Replay surprise" crashed (retroFootReset was not defined) -> fixed.
  * Replay also permanently hid the "अब चिट्ठी पढ़िए" button -> fixed.
  * Mic candle-blow never worked (getSharedAudioCtx was not defined) -> fixed.
  * manifest.json was never linked from index.html, so install did not work -> fixed.
  * #installAppBtn did not exist in the HTML -> added.
  * Shayari screen showed an unfinished placeholder text -> now a friendly line;
    put the written shayari in shayariTracks[i].text (script.js) if you want it shown.
  * Welcome text said "आज ही के दिन" even before the date -> now "1 जनवरी".

EXISTING (unchanged) AUDIO NOTES
  Music/effects/birthday-audio toggles, one tap on "अपना सरप्राइज़ खोलिए" unlocks audio
  on mobile. Hind Ke Sitara loops on the browser + finale screens; letter/shayari stay calm.


MAINTENANCE UPDATE (v6)
  * Fixed the finale Replay button: it referenced an intro caption element that is
    not present in the page. The reset now checks that optional element first, so
    the replay flow can continue without a JavaScript error.
  * Improved the Share button fallback: native share is used when available;
    otherwise WhatsApp opens with both the birthday message and page URL.
    Cancelling the native share no longer unexpectedly opens WhatsApp.
  * Bumped the service-worker cache version to birthday-p2-v6.
  * Removed the bundled .git history from this delivery archive; website features
    and the existing file layout/assets are retained.
