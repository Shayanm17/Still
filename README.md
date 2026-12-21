# Still 0.2.2

Open index.html in a modern browser, even offline. To serve locally during development run `python -m http.server 8080 --bind 127.0.0.1` here and open http://127.0.0.1:8080. With Node.js 18 or newer, `npm run build` copies the static app into dist. No package installation is needed. Use dist as the future Capacitor webDir. Offline use requires a local copy or packaged app.

## Using Still

Mio is the animated companion for Focus Meditation. The first check-in suggests 5, 10 or 15 minutes using time available and the preferred length of the break. Skip or confirm to dismiss it on this browser. The duration is saved locally, without saving answers. The halo is visible immediately. In Visual or Audio mode, follow Mio for a 4-second inhale, optional 3-second hold and 4-second exhale. Skip holds removes future holds and the guidance menu can restore them. Audio adds a synthesized rising and falling tone with soft air. Silent leaves the breath self-paced. The last two stages return to natural breathing. The header speaker mutes all modes without changing layer levels.

Deep Work runs independently for 30, 45, 60, 90 or 120 minutes. Minimal view keeps the clock. After meditation choose Begin Deep Work and confirm a duration.

Soundscape previews changes on interaction. Save and Apply stores the mix on this device. Closing without saving restores the prior mix. Silence clears ambient layers. Mute all also silences the breath guide. Browser background restrictions can interrupt sound or timing.

For other modes, choose a card and press Begin Session. Reset starts immediately. Skip prompt dismisses the current instruction. Skip phase advances the breathing clock to the next four-second boundary. Box Breathing ends at the selected time, even partway through a cycle.

Use the waveform to toggle sound and Settings to adjust volume or reduce motion. Volume is saved locally when available. Sound starts off, pauses with the practice and fades out on exit. The other modes retain their synthesized sound profiles.

Focus recordings come from SpritePilot Ambient Loops (CC0 1.0, see assets/audio/LICENSE.txt). Rain, ocean, forest, wind and river are 13.2-second mono MP3 loops, each stored once inside a lazy local script for direct file access. Playback crossfades 160 ms across the seam. Brown and pink noise, the pad and breath guidance are synthesized. The original Halo clips informed the SVG wave bands and are excluded from dist.

Escape closes a panel, restores an immersive view or exits a session. In Wind Down, tap the black screen or press a key to return. It is a black overlay only. The browser may suspend playback or timing when locked. The timer recalculates from elapsed browser time when visible again. No system alerts are suppressed.

## Implementation and limits

src/experiences.js defines the nine practices, cue times and Orb presets. src/main.js handles the shared clock, setup and controls. src/companion.js animates Mio and runs the check-in. src/focus.js handles Focus sessions, the halo and mixer. src/audio.js uses the Web Audio API. src/orb retains the original shader and local fallback art. assets includes original WebP artwork and licensed Manrope.

For Android, implement an explicitly authorized app-owned Do Not Disturb rule with user and emergency exceptions. Remove only that rule on stop, cancellation or interruption, handle permission denial and reconcile stale state after a crash. Test audio focus, locked-screen playback, timer recovery, GPU performance, touch and safe areas on real hardware. No native plugin or APK is included.
