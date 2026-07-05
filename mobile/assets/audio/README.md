# EasyStudy focus audio

The bundled focus tracks are converted to MP3 for cross-platform playback with `expo-audio`.

Sources:

- `focus-rain.mp3`: converted from Wikimedia Commons `File:Rain (1).ogg`, author ezwa, public domain.
- `focus-forest.mp3`: converted from Wikimedia Commons `File:20090610 0 ambience.ogg`, author nille, public domain.
- `focus-white-noise.mp3`: converted from Wikimedia Commons `File:White noise.ogg`, public domain / ineligible for copyright.
- `focus-cafe.mp3`: converted from Wikimedia Commons `File:Restaurant ambience.ogg`, author stephan, public domain.
- `focus-ocean.mp3`: converted from Wikimedia Commons `File:Oceanwavescrushing.ogg`, author Luftrum, CC BY 3.0.
- `focus-fireplace.mp3`: converted and loop-trimmed from Wikimedia Commons `File:Dry grass burning in open fireplace.ogg`, author ezwa, public domain.
- `focus-brown-noise.mp3`: converted and trimmed from Wikimedia Commons `File:Brown noise 15-00 8kbps.mp3`, author JPxG, CC0.

Conversion used:

```sh
ffmpeg -i input.ogg -ar 44100 -ac 2 -b:a 128k output.mp3
```

Newer focus tracks were normalized to shorter bundled loops with `ffmpeg -t` and 64-112 kbps MP3 output to keep the APK/web bundle size reasonable.
