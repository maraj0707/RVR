# REVERE / Customs — GSAP walkthrough

Use this folder for the scroll section. The separate MP4 is the 30-second video for playback and review; the player here does not need that file.

## Quick preview
Unzip first. Serve the folder over HTTP. For example, run `python3 -m http.server 8000` inside it, then open http://localhost:8000/ and scroll. The chapter buttons are also keyboard accessible.

## Integrate
1. Copy the frames folder and the three scripts and stylesheet to your static assets. Keep the 0000–0899 WebP filenames, including leading zeroes. Serve with Content-Type image/webp.
2. Copy the .rv section from index.html into your page. Set data-frames to your public frame directory (include the trailing slash). Update the poster and preload URLs too. Copy the stylesheet link and load scripts in the same order. If GSAP and ScrollTrigger are already included, load them only once. Run garage.js after the section exists.
3. Let this section own its scroll range. Remove the old video currentTime tween, any other pin on this section and extra scroll smoothing. It uses native scrolling, CSS sticky positioning and ScrollTrigger progress. Ancestors with overflow: hidden/auto or transforms can interfere with sticky positioning. Call ScrollTrigger.refresh() after the page layout settles.
4. Set --travel in garage.css to change pace. Default: 1200svh, or twelve screen heights. Increase it for finer scroll control. The built-in easing has an 86 ms time constant. To adjust it, change both occurrences of 86 in garage.js together. Do not add a second GSAP scrub or a CSS transition to the canvas.
5. The navigation and progress bar are optional. To hide both, use .rv .rv-nav,.rv .rv-track{display:none}. Keep the buttons available for reduced-motion users if possible: they get still views with no animated scroll.

## Image quality and delivery
The player uses all 900 full-HD views, each independently decodable. The canvas is always 1920 × 1080, with the complete view fitted to the viewport. Portrait devices get a wide view with dark margins. On screens larger than the native source, scaling can soften the picture. Avoid CSS filters, zoom or transforms on the player. Do not route frames through a low-resolution image proxy.

Use HTTP/2 or HTTP/3 and cache this versioned folder at the CDN. For versioned URLs use Cache-Control: public, max-age=31536000, immutable; change the folder URL for a new revision. Only the first image is preloaded. Nearby images are decoded on demand; a fast fling or a slow connection may skip intermediate views, but never intentionally substitutes a blurred thumbnail. Test on your real network and target phones.

## Review points
- 0000 — exterior
- 0083–0153 — shutter opens
- 0304 — EXPERIENCES
- 0454 — CREATE
- 0556 — BUILD and the empty B1G chair
- 0658 — helmet, Jaguars shoes and UA kit
- 0805 — CONNECT and football throne
- 0899 — closing message

GSAP and ScrollTrigger 3.13.0 are included with their original license notices. See https://gsap.com/standard-license/.

