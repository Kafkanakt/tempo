import * as Speech from 'expo-speech';
import { setAudioModeAsync } from 'expo-audio';

let ready = false;

export async function initAudio() {
  if (ready) return;
  ready = true;
  // duckOthers: your Spotify/Apple Music dips while a cue plays, then comes back.
  await setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'duckOthers',
    shouldPlayInBackground: true,
  }).catch(() => {});
}

export function say(text: string) {
  Speech.stop();
  Speech.speak(text, { rate: 1.0, pitch: 1.0, language: 'en-US' });
}
