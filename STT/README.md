# NeMo Speech-to-Text Studio

A standalone browser interface for selecting a NeMo ASR model, speaking for up to 25 seconds, and stopping automatically after 3 seconds of silence.

## Features

- Model picker seeded with NeMo ASR options from the NVIDIA NGC collection
- Live transcript display
- Automatic stop at 25 seconds
- Automatic stop after 3 seconds of silence
- Responsive, high-contrast interface

## Usage

Open `index.html` in a Chromium-based browser and allow microphone access.

## Free public hosting

Vercel is the quickest free option for this project because it is already a static site.

1. Push the project to GitHub.
2. Go to Vercel and choose to import the repository.
3. Leave the framework preset as the default auto-detect option.
4. Deploy with no build command and no output directory override.
5. Open the live HTTPS URL Vercel gives you.

You can also use GitHub Pages with the same files if you prefer a purely static host.

If you want a free Node-based host instead, `server.js` now reads `PORT` and `HOST`, so it can run on services like Render, Railway, or similar platforms that inject their own port.

## Important note

Microphone access and the Web Speech API require a secure origin, so the site must be served over HTTPS for live speech recognition to work reliably.

## Notes

This prototype uses the browser Web Speech API for live transcription. The model selector is ready for backend integration if you later want to route audio into a real NeMo inference service.
