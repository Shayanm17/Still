# Still

Open index.html directly in a modern browser. All artwork, scripts, icons and the Manrope variable font are local. No installation, account, API key or network connection is needed.

## Development

Edit the source files and refresh the browser. For local HTTP testing, run `python -m http.server 8080 --bind 127.0.0.1` from this folder and open http://127.0.0.1:8080. No npm dependencies are required.

## Static build

With Node.js 18 or newer, run `npm run build`. The build copies the web files to dist without bundling or changing them. Open dist/index.html to check the result. For a future Capacitor project set webDir to dist, rebuild and sync the native project. No Android project or signed APK is included. Test touch, audio, safe areas and sustained GPU performance on target hardware before shipping.

## Using Still

Choose a card, select a duration beside Begin Session, then enter the preview and press Start. Breathe alternates four seconds in and four seconds out. Pause freezes the timer and visual phase. Escape closes a dialog or exits a session. The header sound switch controls a continuous ambient chord independently of the timer. Sound starts off. Settings can reduce motion beyond the system preference.

## Files

- src/main.js handles controls, timing, SVG icons and synthesized sound.
- src/orb contains the GLSL program and WebGL renderer. The renderer limits resolution and frame rate, suspends hidden rendering and uses local shader stills if WebGL is unavailable. The timer continues when the page is hidden.
- src/styles contains tokens and responsive styles.
- assets contains original procedural WebP artwork and Manrope with its license.

Offline support assumes the files are stored locally or bundled into a native app. A remote site's first visit does not install a service worker.
