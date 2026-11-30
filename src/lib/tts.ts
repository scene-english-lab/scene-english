export type TtsStatus = {
  available: boolean;
  reason?: string;
};

let playGeneration = 0;

export function getTtsStatus(): TtsStatus {
  if (typeof window === "undefined") {
    return { available: false, reason: "服务端无语音" };
  }
  if (!("speechSynthesis" in window)) {
    return { available: false, reason: "当前浏览器不支持语音朗读" };
  }
  return { available: true };
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase() === "en-us") ||
    voices.find((v) => v.lang.toLowerCase() === "en-gb") ||
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
    null
  );
}

export function stopSpeaking(): void {
  playGeneration += 1;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
}

function speakWithGeneration(
  text: string,
  rate: number,
  generation: number,
): Promise<void> {
  if (generation !== playGeneration) return Promise.resolve();
  if (!getTtsStatus().available) return Promise.resolve();

  return new Promise((resolve) => {
    if (generation !== playGeneration) {
      resolve();
      return;
    }

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = rate;
    const voice = pickEnglishVoice();
    if (voice) utter.voice = voice;
    utter.onend = () => resolve();
    utter.onerror = () => resolve();

    const start = () => {
      if (generation !== playGeneration) {
        resolve();
        return;
      }
      const late = pickEnglishVoice();
      if (late) utter.voice = late;
      window.speechSynthesis.speak(utter);
    };

    if (!window.speechSynthesis.getVoices().length) {
      window.speechSynthesis.onvoiceschanged = () => start();
      // Fallback if event never fires
      setTimeout(start, 250);
      return;
    }
    start();
  });
}

export function speak(text: string, rate = 0.9): Promise<void> {
  stopSpeaking();
  const generation = playGeneration;
  return speakWithGeneration(text, rate, generation);
}

export async function speakLines(lines: string[], rate = 0.9): Promise<void> {
  stopSpeaking();
  const generation = playGeneration;
  for (const line of lines) {
    if (generation !== playGeneration) return;
    await speakWithGeneration(line, rate, generation);
  }
}
