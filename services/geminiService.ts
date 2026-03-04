// // const API_BASE = '/api';

// // export async function generateTourScript(): Promise<string> {
// //   const res = await fetch(`${API_BASE}/generate-tour`, {
// //     method: 'POST',
// //     headers: { 'Content-Type': 'application/json' },
// //   });
// //   if (!res.ok) throw new Error(await res.text());
// //   const { text } = await res.json();
// //   return text || 'Initializing session. Welcome to the computational archive.';
// // }

// // export async function speakScript(text: string, onAudioData: (data: string) => void): Promise<void> {
// //   const res = await fetch(`${API_BASE}/speak`, {
// //     method: 'POST',
// //     headers: { 'Content-Type': 'application/json' },
// //     body: JSON.stringify({ text }),
// //   });
// //   if (!res.ok) throw new Error(await res.text());
// //   const { base64 } = await res.json();
// //   if (base64) onAudioData(base64);
// // }


// // geminiService.ts
// // Updated to use OpenVoice V2 local server with AI-generated dynamic text

// const OPENVOICE_BASE = 'http://localhost:8000';

// /**
//  * Generate and speak text for a specific page section.
//  * The server uses Claude AI to generate fresh, humorous text based on page context.
//  * 
//  * @param pageContext - which page/section: "home" | "projects" | "skills" | "contact"
//  * @returns HTMLAudioElement so you can control playback (pause, stop, etc.)
//  */
// export async function speakForPage(
//   pageContext: 'home' | 'projects' | 'skills' | 'contact' | 'default' = 'default',
//   speed: number = 1.0
// ): Promise<HTMLAudioElement> {
//   const res = await fetch(`${OPENVOICE_BASE}/speak`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       page_context: pageContext,   // AI generates text based on this
//       speed,
//       // leave "text" empty so the server generates it dynamically
//     }),
//   });

//   if (!res.ok) {
//     const err = await res.text();
//     throw new Error(`Voice server error: ${err}`);
//   }

//   const audioBlob = await res.blob();
//   const audioUrl = URL.createObjectURL(audioBlob);
//   const audio = new Audio(audioUrl);
//   audio.play();
//   return audio; // return so caller can pause/stop if needed
// }

// /**
//  * Speak a specific custom text in your cloned voice.
//  * Use this when you want to say something specific (not AI-generated).
//  * 
//  * @param text - exact text to speak
//  */
// export async function speakText(
//   text: string,
//   speed: number = 1.0
// ): Promise<HTMLAudioElement> {
//   if (!text.trim()) throw new Error('Text cannot be empty');

//   const res = await fetch(`${OPENVOICE_BASE}/speak`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ text, speed }),
//   });

//   if (!res.ok) {
//     const err = await res.text();
//     throw new Error(`Voice server error: ${err}`);
//   }

//   const audioBlob = await res.blob();
//   const audioUrl = URL.createObjectURL(audioBlob);
//   const audio = new Audio(audioUrl);
//   audio.play();
//   return audio;
// }

// /**
//  * Check if the voice server is running and voice is loaded.
//  */
// export async function checkVoiceServer(): Promise<boolean> {
//   try {
//     const res = await fetch(`${OPENVOICE_BASE}/health`);
//     if (!res.ok) return false;
//     const data = await res.json();
//     return data.voice_loaded === true;
//   } catch {
//     return false;
//   }
// }

// // ── LEGACY SUPPORT ─────────────────────────────────────────────────
// // Kept so existing code using generateTourScript / speakScript doesn't break

// export async function generateTourScript(): Promise<string> {
//   // Now returns a placeholder — actual text is generated server-side
//   return 'Welcome to my portfolio.';
// }

// export async function speakScript(
//   text: string,
//   onAudioData: (data: string) => void
// ): Promise<void> {
//   // Redirect old speakScript calls to new speakText
//   try {
//     await speakText(text);
//     onAudioData('playing'); // signal that audio started
//   } catch (err) {
//     console.error('speakScript error:', err);
//   }
// }


// geminiService.ts
// OpenVoice V2 local server — voice cloning + AI-generated section scripts
// geminiService.ts
// OpenVoice V2 local server — voice cloning + AI-generated section scripts

const OPENVOICE_BASE = 'http://localhost:8000';

// All valid page contexts matching voice_server_fixed.py sections
export type PageContext =
  | 'home'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'contact'
  | 'default';

/**
 * Speak the full pre-generated audio for a portfolio section.
 * Server returns a complete single WAV — no piecing, no splitting.
 *
 * @param pageContext - which section: "home" | "experience" | "projects" | "skills" | "contact"
 * @param speed       - speech speed (0.9 = slightly slower, clearer)
 * @returns HTMLAudioElement — already playing, caller can pause/stop
 */
export async function speakForPage(
  pageContext: PageContext = 'default',
  speed: number = 0.93
): Promise<HTMLAudioElement> {
  const res = await fetch(`${OPENVOICE_BASE}/speak`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      page_context: pageContext,
      speed,
      // text is intentionally empty — server uses pre-generated cache
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Voice server error (${res.status}): ${err}`);
  }

  const audioBlob = await res.blob();
  const audioUrl  = URL.createObjectURL(audioBlob);
  const audio     = new Audio(audioUrl);

  // Clean up object URL when audio finishes to avoid memory leaks
  audio.onended = () => URL.revokeObjectURL(audioUrl);

  audio.play();
  return audio;
}

/**
 * Speak a custom text string in Manogyna's cloned voice.
 * Use when you want to say something specific rather than the section script.
 */
export async function speakText(
  text: string,
  speed: number = 0.93
): Promise<HTMLAudioElement> {
  if (!text.trim()) throw new Error('Text cannot be empty');

  const res = await fetch(`${OPENVOICE_BASE}/speak`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, speed }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Voice server error (${res.status}): ${err}`);
  }

  const audioBlob = await res.blob();
  const audioUrl  = URL.createObjectURL(audioBlob);
  const audio     = new Audio(audioUrl);
  audio.onended   = () => URL.revokeObjectURL(audioUrl);
  audio.play();
  return audio;
}

/**
 * Check if voice server is running and voice is loaded.
 * Also checks if all section audio is pre-generated and cached.
 */
export async function checkVoiceServer(): Promise<boolean> {
  try {
    const res = await fetch(`${OPENVOICE_BASE}/health`);
    if (!res.ok) return false;
    const data = await res.json();
    return data.voice_loaded === true;
  } catch {
    return false;
  }
}

export async function checkCacheReady(): Promise<boolean> {
  try {
    const res = await fetch(`${OPENVOICE_BASE}/cache-status`);
    if (!res.ok) return false;
    const data = await res.json();
    return data.all_ready === true;
  } catch {
    return false;
  }
}

// ── LEGACY SUPPORT ─────────────────────────────────────────────────
// Kept so any existing code using these functions doesn't break

export async function generateTourScript(): Promise<string> {
  return 'Welcome to my portfolio.';
}

export async function speakScript(
  text: string,
  onAudioData: (data: string) => void
): Promise<void> {
  try {
    await speakText(text);
    onAudioData('playing');
  } catch (err) {
    console.error('[speakScript] error:', err);
  }
}