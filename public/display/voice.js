// Speaks the appointment number with the browser's Speech Synthesis API.
let cachedVoices = [];

const loadVoices = () => {
  if (typeof speechSynthesis === "undefined") return [];
  cachedVoices = speechSynthesis.getVoices();
  return cachedVoices;
};

if (typeof speechSynthesis !== "undefined") {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

const pickVoice = () => {
  const voices = cachedVoices.length ? cachedVoices : loadVoices();
  return voices.find(v => v.lang === "en-IN")
    ?? voices.find(v => v.lang.startsWith("en"))
    ?? null;
};

export const speak = (text, times = 1) => {
  if (typeof speechSynthesis === "undefined") return;
  speechSynthesis.cancel(); // never queue up stale announcements
  const voice = pickVoice();
  for (let i = 0; i < times; i++) {
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? "en-IN";
    utterance.rate = 0.9;
    speechSynthesis.speak(utterance);
  }
};

// Speaks the appointment number clearly twice (with Emergency prefix when urgent).
export const announce = (appointment) => {
  const phrase = appointment.isEmergency
    ? `Emergency call. Appointment number ${appointment.pk}.`
    : `Appointment number ${appointment.pk}.`;
  speak(phrase, 2);
};
