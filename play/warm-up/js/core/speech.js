// Read-aloud with the Web Speech API. Music ducks while speaking.
import { audio } from './audio.js';
import { store } from './store.js';
import { spoken } from './rich.js';

let voice = null;
function pickVoice() {
  const vs = window.speechSynthesis?.getVoices() || [];
  voice = vs.find((v) => /en-IN/i.test(v.lang)) || vs.find((v) => /en-GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); window.speechSynthesis.onvoiceschanged = pickVoice; }
export const canSpeak = () => 'speechSynthesis' in window;
export function speak(text) {
  if (!canSpeak() || store.settings.silent) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(spoken(text));
  if (voice) u.voice = voice;
  u.rate = 0.95; u.pitch = 1.05;
  u.onstart = () => audio.duck(true);
  u.onend = u.onerror = () => audio.duck(false);
  window.speechSynthesis.speak(u);
  return true;
}
export const stopSpeaking = () => { if (canSpeak()) window.speechSynthesis.cancel(); audio.duck(false); };
