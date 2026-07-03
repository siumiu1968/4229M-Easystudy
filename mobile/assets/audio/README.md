# EasyStudy focus audio

The bundled focus tracks are converted to MP3 for cross-platform playback with `expo-audio`.

Sources:

- `focus-rain.mp3`: converted from Wikimedia Commons `File:Rain (1).ogg`, author ezwa, public domain.
- `focus-forest.mp3`: converted from Wikimedia Commons `File:20090610 0 ambience.ogg`, author nille, public domain.
- `focus-white-noise.mp3`: converted from Wikimedia Commons `File:White noise.ogg`, public domain / ineligible for copyright.

Conversion used:

```sh
ffmpeg -i input.ogg -ar 44100 -ac 2 -b:a 128k output.mp3
```
