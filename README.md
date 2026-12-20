# Still 0.2.0

Open index.html in a modern browser, even offline. To serve locally during development run `python -m http.server 8080 --bind 127.0.0.1` here and open http://127.0.0.1:8080. With Node.js 18 or newer, `npm run build` copies the static app into dist. No package installation is needed. Use dist as the future Capacitor webDir. Offline use requires a local copy or packaged app.

## Using Still

Select a card and press Begin Session to review its practice, timing and sound. Reset starts immediately. The minutes button opens setup for any mode. Custom Focus accepts 1–240 whole minutes. Pre-focus Meditation ends with an optional 15-minute Quick Focus block. Skip prompt dismisses the current instruction without shortening the practice. Skip phase advances the breathing clock to the next four-second boundary. Box Breathing ends at the selected time, even partway through a cycle.

Use the waveform to toggle sound and Settings to adjust volume or reduce motion. Volume is saved locally when available. Sound starts off, pauses with the practice and fades out on exit. All five profiles are synthesized approximations, without narration or recorded nature sounds.

Escape closes a panel, restores an immersive view or exits a session. In Wind Down, tap the black screen or press a key to return. It is a black overlay only. The browser may suspend playback or timing when locked. The timer recalculates from elapsed browser time when visible again. No system alerts are suppressed.

## Implementation and limits

src/experiences.js defines the nine practices, cue times and Orb presets. src/main.js handles the shared clock, setup and controls. src/audio.js uses the Web Audio API. src/orb retains the original shader and local fallback art. assets includes original WebP artwork and licensed Manrope.

For Android, implement an explicitly authorized app-owned Do Not Disturb rule with user and emergency exceptions. Remove only that rule on stop, cancellation or interruption, handle permission denial and reconcile stale state after a crash. Test audio focus, locked-screen playback, timer recovery, GPU performance, touch and safe areas on real hardware. No native plugin or APK is included.
