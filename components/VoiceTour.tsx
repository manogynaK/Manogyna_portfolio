
// import React, { useState, useRef, useEffect } from 'react';
// import { speakForPage } from '../services/geminiService';

// const BROWSER_FALLBACK_SCRIPT =
//   "Welcome to Manogyna's portfolio. This is the browser fallback voice because the cloned-voice server is unavailable right now.";

// const VoiceTour: React.FC = () => {
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [tourActive, setTourActive] = useState(false);
//   const [currentSectionId, setCurrentSectionId] = useState<string>('hero');
//   const audioRef = useRef<HTMLAudioElement | null>(null);
//   const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

//   const mapSectionToPageContext = (
//     id: string
//   ): 'home' | 'projects' | 'skills' | 'contact' | 'default' => {
//     if (id === 'projects') return 'projects';
//     if (id === 'contact') return 'contact';
//     if (id === 'experience' || id === 'education') return 'skills';
//     return 'home';
//   };

//   const speakWithBrowserVoice = async (text: string) => {
//     if (!('speechSynthesis' in window)) {
//       throw new Error('SpeechSynthesis not supported in this browser');
//     }

//     window.speechSynthesis.cancel();

//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.rate = 0.95;
//     utterance.pitch = 1.02;
//     utterance.lang = 'en-IN';

//     const voices = window.speechSynthesis.getVoices();
//     const preferred = voices.find(v => v.lang.toLowerCase().startsWith('en-in')) ||
//       voices.find(v => v.lang.toLowerCase().startsWith('en-')) ||
//       voices[0];
//     if (preferred) utterance.voice = preferred;

//     utteranceRef.current = utterance;
//     setIsPlaying(true);

//     // Start speech immediately (browsers require this in user-gesture window)
//     window.speechSynthesis.speak(utterance);

//     await new Promise<void>((resolve) => {
//       utterance.onend = () => resolve();
//       utterance.onerror = () => resolve();
//       setTimeout(resolve, 60000);
//     });

//     setIsPlaying(false);
//   };

//   const handlePlayTour = async () => {
//     if (loading || isPlaying) return;
//     setLoading(true);

//     try {
//       setTourActive(true);
//       setIsPlaying(true);
//     } catch (err) {
//       console.error('Voice tour failed:', err);
//       alert('Voice tour failed to play. Try refreshing the page or using a different browser.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Observe which section is in view, but only while tour is active
//   useEffect(() => {
//     if (!tourActive) return;

//     const sections = Array.from(
//       document.querySelectorAll<HTMLElement>('section[id]')
//     );
//     if (!sections.length) return;

//     const observer = new IntersectionObserver(
//       (entries) => {
//         let bestId = currentSectionId;
//         let bestRatio = 0;
//         for (const entry of entries) {
//           if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
//             bestRatio = entry.intersectionRatio;
//             bestId = (entry.target as HTMLElement).id;
//           }
//         }
//         if (bestRatio > 0 && bestId !== currentSectionId) {
//           setCurrentSectionId(bestId);
//         }
//       },
//       { threshold: [0.4, 0.6, 0.8] }
//     );

//     sections.forEach((sec) => observer.observe(sec));
//     return () => observer.disconnect();
//   }, [tourActive, currentSectionId]);

//   // When current section changes (and tour is active), speak page-specific text
//   useEffect(() => {
//     if (!tourActive) return;

//     const pageContext = mapSectionToPageContext(currentSectionId);
//     let cancelled = false;

//     (async () => {
//       try {
//         const audio = await speakForPage(pageContext, 1.0);
//         if (cancelled) {
//           audio.pause();
//           return;
//         }
//         if (audioRef.current) {
//           audioRef.current.pause();
//         }
//         audioRef.current = audio;
//         setIsPlaying(true);
//       } catch (err) {
//         console.error('speakForPage failed, using browser fallback:', err);
//         await speakWithBrowserVoice(BROWSER_FALLBACK_SCRIPT);
//       }
//     })();

//     return () => {
//       cancelled = true;
//     };
//   }, [tourActive, currentSectionId]);

//   return (
//     <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
//       {isPlaying && (
//         <div className="max-w-xs rounded-2xl bg-white/95 shadow-xl border border-gray-200 px-4 py-3 text-xs text-gray-700">
//           <div className="mb-1 flex items-center gap-2">
//             <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
//             <span className="tracking-[0.18em] uppercase text-[10px] text-gray-500">
//               Voice tour playing
//             </span>
//           </div>
//           <p className="leading-relaxed italic">
//             {"Playing tour audio..."}
//           </p>
//         </div>
//       )}

//       <button
//         type="button"
//         onClick={handlePlayTour}
//         disabled={loading}
//         className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-[11px] font-semibold tracking-[0.2em] uppercase shadow-lg transition
//         ${loading ? 'bg-gray-300 text-gray-600 cursor-wait' : 'bg-black text-white hover:bg-gray-900 cursor-pointer'}`}
//       >
//         {loading ? (
//           <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
//         ) : (
//           <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/15">
//             <span className="ml-0.5 border-l-4 border-y-[4px] border-y-transparent border-white" />
//           </span>
//         )}
//         <span>{loading ? 'Preparing tour…' : 'Play tour'}</span>
//       </button>
//     </div>
//   );
// };

// export default VoiceTour;

// import React, { useState, useRef, useEffect } from 'react';
// import { speakForPage, checkVoiceServer } from '../services/geminiService';

// const VoiceTour: React.FC = () => {
//   const [isPlaying, setIsPlaying]           = useState(false);
//   const [loading, setLoading]               = useState(false);
//   const [tourActive, setTourActive]         = useState(false);
//   const [serverOnline, setServerOnline]     = useState(false);
//   const [currentSectionId, setCurrentSectionId] = useState<string>('hero');
//   const [displayText, setDisplayText]       = useState<string>('');
//   const audioRef    = useRef<HTMLAudioElement | null>(null);
//   const speakingRef = useRef(false); // prevent overlapping speaks

//   // ── Map section IDs to page contexts ─────────────────────────────
//   const mapSectionToPageContext = (
//     id: string
//   ): 'home' | 'projects' | 'skills' | 'contact' | 'default' => {
//     if (id === 'projects')                          return 'projects';
//     if (id === 'contact')                           return 'contact';
//     if (id === 'experience' || id === 'education')  return 'skills';
//     if (id === 'hero' || id === 'home')             return 'home';
//     return 'default';
//   };

//   // ── Check server health on mount (just to show status) ───────────
//   useEffect(() => {
//     checkVoiceServer().then(ok => setServerOnline(ok));
//   }, []);

//   // ── Stop everything ───────────────────────────────────────────────
//   const stopAll = () => {
//     if (audioRef.current) {
//       audioRef.current.pause();
//       audioRef.current = null;
//     }
//     window.speechSynthesis?.cancel();
//     speakingRef.current = false;
//     setIsPlaying(false);
//     setDisplayText('');
//   };

//   // ── Browser fallback voice ────────────────────────────────────────
//   const speakWithBrowserVoice = async (text: string) => {
//     if (!('speechSynthesis' in window)) return;
//     window.speechSynthesis.cancel();

//     const utterance    = new SpeechSynthesisUtterance(text);
//     utterance.rate     = 0.95;
//     utterance.pitch    = 1.02;
//     utterance.lang     = 'en-IN';

//     const voices   = window.speechSynthesis.getVoices();
//     const preferred =
//       voices.find(v => v.lang.toLowerCase().startsWith('en-in')) ||
//       voices.find(v => v.lang.toLowerCase().startsWith('en-')) ||
//       voices[0];
//     if (preferred) utterance.voice = preferred;

//     setDisplayText(text);
//     setIsPlaying(true);
//     window.speechSynthesis.speak(utterance);

//     await new Promise<void>(resolve => {
//       utterance.onend   = () => resolve();
//       utterance.onerror = () => resolve();
//       setTimeout(resolve, 60_000);
//     });

//     setIsPlaying(false);
//     setDisplayText('');
//   };

//   // ── Speak for a section ───────────────────────────────────────────
//   const speakSection = async (sectionId: string) => {
//     if (speakingRef.current) return; // don't overlap
//     speakingRef.current = true;

//     const pageContext = mapSectionToPageContext(sectionId);
//     setDisplayText('Generating audio…');
//     setIsPlaying(true);

//     try {
//       const audio = await speakForPage(pageContext, 1.0);

//       if (!speakingRef.current) {
//         // Tour was stopped while we were fetching — discard
//         audio.pause();
//         return;
//       }

//       // Stop any previous audio
//       if (audioRef.current) audioRef.current.pause();
//       audioRef.current = audio;

//       setDisplayText(`Speaking: ${pageContext} section`);

//       audio.onended = () => {
//         speakingRef.current = false;
//         setIsPlaying(false);
//         setDisplayText('');
//       };

//     } catch (err) {
//       console.warn('OpenVoice failed, using browser fallback:', err);
//       speakingRef.current = false;
//       const fallbacks: Record<string, string> = {
//         home:     "Welcome! I'm Manogyna, an AI and ML engineer specializing in GenAI and full-stack delivery.",
//         projects: "Here are my projects — each one solving a real problem with smart engineering.",
//         skills:   "My skills span machine learning, GenAI, cloud architecture, and full-stack development.",
//         contact:  "Want to collaborate? I'd love to hear from you — let's build something great together.",
//         default:  "Thanks for visiting my portfolio. I'm Manogyna, an AI and ML engineer.",
//       };
//       const ctx = mapSectionToPageContext(sectionId);
//       await speakWithBrowserVoice(fallbacks[ctx] ?? fallbacks.default);
//     }
//   };

//   // ── Handle Play button click ──────────────────────────────────────
//   const handlePlayTour = async () => {
//     if (loading) return;

//     // If tour is already playing, stop it
//     if (tourActive) {
//       stopAll();
//       setTourActive(false);
//       return;
//     }

//     setLoading(true);
//     setDisplayText('Checking voice server…');

//     try {
//       const ok = await checkVoiceServer();
//       setServerOnline(ok);

//       if (!ok) {
//         // Server offline — warn but still allow browser fallback
//         console.warn('Voice server offline — will use browser fallback');
//         setDisplayText('Server offline, using browser voice…');
//       }

//       setTourActive(true);
//       // Speak the current visible section immediately on play
//       await speakSection(currentSectionId);

//     } catch (err) {
//       console.error('handlePlayTour error:', err);
//       setDisplayText('');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ── Observe sections while tour is active ─────────────────────────
//   useEffect(() => {
//     if (!tourActive) return;

//     const sections = Array.from(
//       document.querySelectorAll<HTMLElement>('section[id]')
//     );
//     if (!sections.length) return;

//     const observer = new IntersectionObserver(
//       entries => {
//         let bestId    = currentSectionId;
//         let bestRatio = 0;
//         for (const entry of entries) {
//           if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
//             bestRatio = entry.intersectionRatio;
//             bestId    = (entry.target as HTMLElement).id;
//           }
//         }
//         if (bestRatio > 0 && bestId !== currentSectionId) {
//           setCurrentSectionId(bestId);
//         }
//       },
//       { threshold: [0.4, 0.6, 0.8] }
//     );

//     sections.forEach(sec => observer.observe(sec));
//     return () => observer.disconnect();
//   }, [tourActive]);

//   // ── Speak when section changes (only while tour active) ───────────
//   useEffect(() => {
//     if (!tourActive) return;
//     speakSection(currentSectionId);
//   }, [currentSectionId]); // eslint-disable-line react-hooks/exhaustive-deps

//   // ── Cleanup on unmount ────────────────────────────────────────────
//   useEffect(() => {
//     return () => stopAll();
//   }, []);

//   // ── UI ────────────────────────────────────────────────────────────
//   return (
//     <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

//       {/* Server status indicator */}
//       <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
//         <span className={`inline-flex h-2 w-2 rounded-full ${serverOnline ? 'bg-emerald-500' : 'bg-red-400'}`} />
//         {serverOnline ? 'Voice server online' : 'Voice server offline'}
//       </div>

//       {/* Now playing card */}
//       {isPlaying && displayText && (
//         <div className="max-w-xs rounded-2xl bg-white/95 shadow-xl border border-gray-200 px-4 py-3 text-xs text-gray-700">
//           <div className="mb-1 flex items-center gap-2">
//             <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
//             <span className="tracking-[0.18em] uppercase text-[10px] text-gray-500">
//               Voice tour active
//             </span>
//           </div>
//           <p className="leading-relaxed italic">{displayText}</p>
//         </div>
//       )}

//       {/* Play / Stop button */}
//       <button
//         type="button"
//         onClick={handlePlayTour}
//         disabled={loading}
//         className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-[11px] font-semibold
//           tracking-[0.2em] uppercase shadow-lg transition
//           ${loading
//             ? 'bg-gray-300 text-gray-600 cursor-wait'
//             : tourActive
//               ? 'bg-red-600 text-white hover:bg-red-700 cursor-pointer'
//               : 'bg-black text-white hover:bg-gray-900 cursor-pointer'
//           }`}
//       >
//         {loading ? (
//           <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
//         ) : tourActive ? (
//           // Stop icon
//           <span className="inline-flex h-3 w-3 bg-white rounded-sm" />
//         ) : (
//           // Play icon
//           <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/15">
//             <span className="ml-0.5 border-l-4 border-y-[4px] border-y-transparent border-white" />
//           </span>
//         )}
//         <span>
//           {loading ? 'Preparing…' : tourActive ? 'Stop tour' : 'Play tour'}
//         </span>
//       </button>

//     </div>
//   );
// };

// export default VoiceTour;
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { speakForPage, checkVoiceServer, checkCacheReady, PageContext } from '../services/geminiService';

// ── Fallback scripts (used when server is completely offline) ──────
const FALLBACK_SCRIPTS: Record<string, string> = {
  home: `Welcome to my portfolio. I am Manogyna, an AI and machine learning engineer
    with a strong product mindset and a habit of building things that work in production.
    At Amoga Software, I took an OCR pipeline processing Purchase Orders, GRNs, and invoices
    from fifty percent accuracy to eighty five percent in production.
    I was promoted from Engineer to Senior Engineer in twelve months.
    This portfolio shows not just what I built, but how I think.`,

  experience: `At Amoga Software, a product startup building Salesforce-like enterprise tools,
    I joined as an Engineer and was promoted to Senior Engineer in twelve months.
    My most impactful work was an OCR pipeline I took from fifty to eighty five percent accuracy
    on real irregular documents like Purchase Orders, GRNs, and invoices.
    After promotion I owned architecture decisions, led client-facing technical discussions,
    drove end to end project delivery, and mentored junior engineers.`,

  projects: `My most production-critical project was the OCR pipeline at Amoga Software.
    Documents came in every format imaginable: irregular layouts, handwritten fields,
    poor scan quality, multiple languages, and missing data.
    The baseline was fifty percent accuracy. I redesigned the preprocessing pipeline,
    wrote custom field mapping rules, and combined Tesseract, AWS Textract, and Gemini OCR
    to reach eighty five percent accuracy in production.
    In document intelligence, preprocessing is everything.`,

  skills: `My skills were built in production, not tutorials.
    At Amoga I combined Tesseract, AWS Textract, and Gemini OCR to solve real document challenges.
    On the GenAI side I work with LLMs, LLaMA, and Stable Diffusion.
    On the ML side I have built industrial forecasting models and ensemble classifiers.
    On the engineering side I am comfortable with Python, Flutter, Firebase, and React.
    The skill I value most is knowing which tool fits which problem.`,

  contact: `I am currently open to senior AI and ML engineering roles.
    I bring measurable production impact: eighty five percent OCR accuracy on documents
    that previously sat at fifty, a twelve month promotion track record,
    GenAI depth, and full stack delivery range.
    Whether you have a specific role in mind or just want to talk,
    reach out. I respond fast and promise it will be worth your time.`,

  default: `Welcome. I am Manogyna, Senior AI and ML Engineer at Amoga Software,
    promoted within twelve months. I shipped a production OCR pipeline from fifty
    to eighty five percent accuracy and built real time GenAI applications.
    Take a look around.`,
};

// ── Map section IDs to page contexts ─────────────────────────────
// Exact section IDs from App.tsx:
// hero, about, projects, experience, education, contact
const mapSectionToContext = (id: string): PageContext => {
  const lower = id.toLowerCase();
  if (lower === 'projects')                    return 'projects';
  if (lower === 'contact')                     return 'contact';
  if (lower === 'experience')                  return 'experience';
  if (lower === 'education')                   return 'experience'; // education → experience audio
  if (lower === 'hero' || lower === 'about')   return 'home';       // about → home audio (intro)
  return 'default';
};

const VoiceTour: React.FC = () => {
  const [isPlaying, setIsPlaying]       = useState(false);
  const [loading, setLoading]           = useState(false);
  const [tourActive, setTourActive]     = useState(false);
  const [serverOnline, setServerOnline] = useState(false);
  const [cacheReady, setCacheReady]     = useState(false);
  const [statusText, setStatusText]     = useState('');
  const [currentSection, setCurrentSection] = useState('hero');

  const audioRef       = useRef<HTMLAudioElement | null>(null);
  const isSpeakingRef  = useRef(false);
  const tourActiveRef  = useRef(false);

  // Keep ref in sync with state
  useEffect(() => { tourActiveRef.current = tourActive; }, [tourActive]);

  // ── Poll server + cache status on mount ───────────────────────
  useEffect(() => {
    const checkStatus = async () => {
      const online = await checkVoiceServer();
      setServerOnline(online);
      if (online) {
        const ready = await checkCacheReady();
        setCacheReady(ready);
      }
    };

    checkStatus();

    // Poll every 10 seconds until cache is ready
    const interval = setInterval(async () => {
      const online = await checkVoiceServer();
      setServerOnline(online);
      if (online) {
        const ready = await checkCacheReady();
        setCacheReady(ready);
        if (ready) clearInterval(interval); // stop polling once ready
      }
    }, 10_000);

    return () => clearInterval(interval);
  }, []);

  // ── Stop all audio cleanly ─────────────────────────────────────
  const stopAll = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current     = null;
    }
    window.speechSynthesis?.cancel();
    isSpeakingRef.current = false;
    setIsPlaying(false);
    setStatusText('');
  }, []);

  // ── Browser fallback TTS ───────────────────────────────────────
  const speakBrowserFallback = useCallback(async (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const clean      = text.replace(/\s+/g, ' ').trim();
    const utterance  = new SpeechSynthesisUtterance(clean);
    utterance.rate   = 0.92;
    utterance.pitch  = 1.05;
    utterance.lang   = 'en-IN';
    utterance.volume = 1.0;

    const voices    = window.speechSynthesis.getVoices();
    const preferred =
      voices.find(v => v.lang.toLowerCase().startsWith('en-in'))  ||
      voices.find(v => v.name.toLowerCase().includes('female'))   ||
      voices.find(v => v.lang.toLowerCase().startsWith('en-'))    ||
      voices[0];
    if (preferred) utterance.voice = preferred;

    isSpeakingRef.current = true;
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);

    await new Promise<void>(resolve => {
      utterance.onend   = () => resolve();
      utterance.onerror = () => resolve();
      setTimeout(resolve, 120_000);
    });

    isSpeakingRef.current = false;
    if (tourActiveRef.current) setIsPlaying(false);
  }, []);

  // ── Speak a section — serve from cache, fallback if needed ────
  const speakSection = useCallback(async (sectionId: string) => {
    // Stop any current audio before starting new section
    if (isSpeakingRef.current) {
      stopAll();
      await new Promise(r => setTimeout(r, 200));
    }

    if (!tourActiveRef.current) return;

    isSpeakingRef.current = true;
    const context = mapSectionToContext(sectionId);
    console.log(`[VoiceTour] Section ID: '${sectionId}' → Context: '${context}'`);

    setStatusText(cacheReady ? `Loading ${context}...` : `Generating ${context} audio...`);
    setIsPlaying(true);

    try {
      // Fetch complete pre-generated WAV from server
      const audio = await speakForPage(context, 0.93);

      if (!tourActiveRef.current) {
        audio.pause();
        isSpeakingRef.current = false;
        setIsPlaying(false);
        return;
      }

      if (audioRef.current) audioRef.current.pause();
      audioRef.current = audio;

      setStatusText(`${context.charAt(0).toUpperCase() + context.slice(1)} section`);

      audio.onended = () => {
        isSpeakingRef.current = false;
        if (tourActiveRef.current) {
          setIsPlaying(false);
          setStatusText('Scroll to next section...');
        }
      };

      audio.onerror = () => {
        isSpeakingRef.current = false;
        setIsPlaying(false);
        setStatusText('');
      };

    } catch (err) {
      console.warn('[VoiceTour] Server failed, using browser fallback:', err);
      isSpeakingRef.current = false;
      if (!tourActiveRef.current) return;

      const fallback = FALLBACK_SCRIPTS[context] ?? FALLBACK_SCRIPTS.default;
      setStatusText(`${context} (browser voice)`);
      await speakBrowserFallback(fallback);

      if (tourActiveRef.current) setStatusText('Scroll to next section...');
    }
  }, [stopAll, speakBrowserFallback, cacheReady]);

  // ── Play / Stop button handler ─────────────────────────────────
  const handleToggleTour = useCallback(async () => {
    if (loading) return;

    // Stop tour if already active
    if (tourActive) {
      stopAll();
      setTourActive(false);
      setStatusText('');
      return;
    }

    setLoading(true);
    setStatusText('Checking voice server...');

    const online = await checkVoiceServer();
    setServerOnline(online);

    if (!online) {
      setStatusText('Using browser voice (server offline)');
    } else {
      const ready = await checkCacheReady();
      setCacheReady(ready);
      setStatusText(ready ? 'Voice ready!' : 'Generating audio, may take a moment...');
    }

    setTourActive(true);
    setLoading(false);

    // Start speaking current visible section immediately
    await speakSection(currentSection);

  }, [loading, tourActive, currentSection, stopAll, speakSection]);

  // ── Intersection observer — track current visible section ──────
  useEffect(() => {
    if (!tourActive) return;

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('section[id]')
    );
    if (!sections.length) return;

    // Only sections we care about — skip trusted-strip which has no id
    const validIds = ['hero', 'about', 'projects', 'experience', 'education', 'contact'];

    let debounceTimer: ReturnType<typeof setTimeout>;

    const observer = new IntersectionObserver(
      entries => {
        let bestId    = '';
        let bestRatio = 0;
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).id;
          if (!validIds.includes(id)) continue;
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestId    = id;
          }
        }

        if (bestId && bestRatio > 0.45 && bestId !== currentSection) {
          // Debounce — only trigger after user stays on section 800ms
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            setCurrentSection(bestId);
          }, 800);
        }
      },
      { threshold: [0.3, 0.45, 0.6, 0.75] }
    );

    sections.forEach(s => {
      if (validIds.includes(s.id)) observer.observe(s);
    });

    return () => {
      observer.disconnect();
      clearTimeout(debounceTimer);
    };
  }, [tourActive, currentSection]);

  // ── Speak when section changes (tour must be active) ──────────
  useEffect(() => {
    if (!tourActive) return;
    speakSection(currentSection);
  }, [currentSection]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Cleanup on unmount ─────────────────────────────────────────
  useEffect(() => () => stopAll(), [stopAll]);

  // ── UI ─────────────────────────────────────────────────────────
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">

      {/* Server + cache status indicator */}
      <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
        <span className={`h-1.5 w-1.5 rounded-full transition-colors ${
          serverOnline
            ? cacheReady ? 'bg-emerald-400' : 'bg-amber-400'
            : 'bg-red-400'
        }`} />
        {!serverOnline
          ? 'Browser voice mode'
          : cacheReady
            ? 'Cloned voice ready'
            : 'Preparing voice audio...'}
      </div>

      {/* Status card — shown while tour is active */}
      {tourActive && statusText && (
        <div className="max-w-[220px] rounded-xl bg-white/95 shadow-lg border border-gray-100 px-3 py-2 text-xs text-gray-600">
          <div className="flex items-center gap-2 mb-1">
            {isPlaying && (
              <span className="flex gap-[3px] items-end h-3">
                {[0, 150, 300].map(d => (
                  <span
                    key={d}
                    className="inline-block w-[3px] bg-emerald-500 rounded-full animate-bounce"
                    style={{ height: '100%', animationDelay: `${d}ms` }}
                  />
                ))}
              </span>
            )}
            <span className="tracking-wider uppercase text-[9px] text-gray-400 font-medium">
              {isPlaying ? 'Speaking' : 'Voice Tour'}
            </span>
          </div>
          <p className="text-gray-500 leading-snug">{statusText}</p>
        </div>
      )}

      {/* Play / Stop button */}
      <button
        type="button"
        onClick={handleToggleTour}
        disabled={loading}
        aria-label={tourActive ? 'Stop voice tour' : 'Play voice tour'}
        className={`
          inline-flex items-center gap-2 rounded-full px-5 py-2.5
          text-[11px] font-semibold tracking-[0.18em] uppercase
          shadow-lg transition-all duration-200 select-none
          ${loading
            ? 'bg-gray-200 text-gray-400 cursor-wait'
            : tourActive
              ? 'bg-gray-900 text-white hover:bg-red-600 cursor-pointer'
              : 'bg-black text-white hover:bg-gray-800 cursor-pointer'
          }
        `}
      >
        {loading ? (
          <span className="h-3 w-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
        ) : tourActive ? (
          // Stop square icon
          <span className="h-3 w-3 bg-white rounded-sm flex-shrink-0" />
        ) : (
          // Play triangle icon
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/20 flex-shrink-0">
            <span className="ml-[2px] border-l-[5px] border-y-[4px] border-y-transparent border-l-white" />
          </span>
        )}
        <span>
          {loading ? 'Loading...' : tourActive ? 'Stop tour' : 'Play tour'}
        </span>
      </button>

    </div>
  );
};

export default VoiceTour;