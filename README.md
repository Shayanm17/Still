# Still 0.3.0

Open index.html in a modern browser, even offline. To serve locally during development run `python -m http.server 8080 --bind 127.0.0.1` here and open http://127.0.0.1:8080. With Node.js 18 or newer, `npm run build` copies the static app into dist. No package installation is needed. Use dist as the future Capacitor webDir. Offline use requires a local copy or packaged app.

## Using Still

Mio is the animated companion for Focus Meditation. The first check-in suggests 5, 10 or 15 minutes using time available and the preferred length of the break. Skip or confirm to dismiss it on this browser. The duration is saved locally, without saving answers. The halo is visible immediately. In Visual or Audio mode, follow Mio for a 4-second inhale, optional 3-second hold and 4-second exhale. Skip holds removes future holds and the guidance menu can restore them. Audio adds a synthesized rising and falling tone. Silent leaves the breath self-paced. The last two stages return to natural breathing. The header speaker mutes all modes without changing layer levels.

Deep Work runs independently for 30, 45, 60, 90 or 120 minutes. Minimal view keeps the clock. After meditation choose Begin Deep Work and confirm a duration.

Soundscape previews changes on interaction. Save and Apply stores the mix on this device. Closing without saving restores the prior mix. Silence clears ambient layers. Mute all also silences the breath guide. Browser background restrictions can interrupt sound or timing.

Calm Meditation lasts 3 or 5 minutes. Wind Down lasts 10, 15 or 20 minutes. Both offer optional breath cues without holds, independent Soundscape presets and a four-second preparation period. Skip prompt dismisses the current instruction. The waveform opens the mixer. Save and Apply keeps each mode's mix and guidance locally. Settings controls reduced motion and Mio. Drag Mio or use arrow keys to reposition.

Let It Go keeps thoughts in memory only. Drag bubbles, tap to release, or choose Release all. Night Journal saves only on Save entry. History opens saved entries for editing or deletion. Entries remain in this browser profile in unencrypted local storage. Clearing site data or changing origin may remove access. No remote backup is made.

Mio uses transparent WebP renders from the supplied character_complete GLB models with glass highlights and a CSS halo. This avoids a second live 3D scene. The full model files are excluded from dist. The character is hidden during writing, Minimal view and Black screen.

Focus recordings come from SpritePilot Ambient Loops (CC0 1.0, see assets/audio/LICENSE.txt). Rain, ocean, forest, wind and river are 13.2-second mono MP3 loops, each stored once inside a lazy local script for direct file access. Playback crossfades 160 ms across the seam. Brown and pink noise, the pad and breath guidance are synthesized. The original Halo clips informed the SVG wave bands and are excluded from dist.

Escape closes a panel, restores an immersive view or exits a session. In Wind Down, tap the black screen or press a key to return. It is a black overlay only. The browser may suspend playback or timing when locked. The timer recalculates from elapsed browser time when visible again. No system alerts are suppressed.

## Implementation and limits

The selected experience is saved by ID. Unsupported IDs, including the former Breathe and Reset modes, fall back to Focus. Focus breath guidance remains in src/focus.js for Focus Meditation. The inactive Breathe and Reset artwork remains in assets.

src/experiences.js defines the three core experiences, their practices, cue times and Orb presets. src/main.js handles the shared clock, setup and controls. src/companion.js animates Mio and runs the check-in. src/focus.js handles Focus stages, the shared halo and mixer. src/reflection.js handles Let It Go and Night Journal. src/audio.js uses the Web Audio API. src/orb retains the original shader and local fallback art. assets includes original WebP artwork and licensed Manrope.

For Android, implement an explicitly authorized app-owned Do Not Disturb rule with user and emergency exceptions. Remove only that rule on stop, cancellation or interruption, handle permission denial and reconcile stale state after a crash. Test audio focus, locked-screen playback, timer recovery, GPU performance, touch and safe areas on real hardware. No native plugin or APK is included.
