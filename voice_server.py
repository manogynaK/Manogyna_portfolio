"""
STEP 1 — OpenVoice V2 Voice Cloning Server (Windows)
======================================================
Clones your actual voice from a short audio sample.
MIT Licensed. Works on CPU (no Nvidia GPU required).

SETUP (run once in terminal):
------------------------------
# 1. Create venv with Python 3.9 (required by OpenVoice)
py -3.9 -m venv openvoice_env
openvoice_env\\Scripts\\activate

# 2. Clone OpenVoice
git clone https://github.com/myshell-ai/OpenVoice.git
cd OpenVoice

# 3. Install OpenVoice
pip install -e .

# 4. Install MeloTTS (base TTS engine used by OpenVoice v2)
pip install git+https://github.com/myshell-ai/MeloTTS.git
python -m unidic download

# 5. Download OpenVoice V2 checkpoints (~200MB)
#    Windows: use curl or download manually from the URL below
curl -L -o checkpoints_v2.zip "https://myshell-public-repo-host.s3.amazonaws.com/openvoice/checkpoints_v2_0417.zip"
tar -xf checkpoints_v2.zip

# 6. Install server dependencies
pip install fastapi uvicorn

# 7. Copy THIS file into the OpenVoice folder and run:
python voice_server.py

RECORD YOUR VOICE SAMPLE:
--------------------------
- Record 10-30 seconds of yourself speaking clearly
- Save as my_voice.mp4 (or .wav) in the OpenVoice folder
- Quiet room, normal speaking pace, any topic
"""

import os
import io
import sys
import subprocess
import json
import random
import asyncio
import urllib.request
import torch
import shutil
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

# ── BOOTSTRAP ───────────────────────────────────────────────────────
# This repo keeps OpenVoice as a subfolder (`./OpenVoice`). Upstream OpenVoice
# expects CWD == OpenVoice/ so relative imports and `./checkpoints_v2` work.
SCRIPT_DIR = Path(__file__).resolve().parent
OPENVOICE_DIR = (
    (SCRIPT_DIR / "OpenVoice")
    if (SCRIPT_DIR / "OpenVoice" / "openvoice").exists()
    else SCRIPT_DIR
)

if OPENVOICE_DIR.exists():
    try:
        os.chdir(OPENVOICE_DIR)
    except OSError:
        pass

if str(OPENVOICE_DIR) not in sys.path:
    sys.path.insert(0, str(OPENVOICE_DIR))

exe_lower = sys.executable.lower()
if "xtts-env" in exe_lower or "xtts_env" in exe_lower:
    print(
        "[WARN] You appear to be running under xtts-env. "
        "OpenVoice should be run from openvoice_env for correct dependencies."
    )

# ── CONFIG ─────────────────────────────────────────────────────────
VOICE_SAMPLE_ENV = os.getenv("VOICE_SAMPLE", "").strip()
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
CHECKPOINTS_DIR  = str(Path("./checkpoints_v2").resolve())
OUTPUT_TEMP      = str(Path("./tmp_output.wav").resolve())
DEVICE          = "cuda" if torch.cuda.is_available() else "cpu"
PORT            = 8000
# ───────────────────────────────────────────────────────────────────

app = FastAPI(title="OpenVoice V2 Clone Server")

# Allow browser app (localhost:3000) to call this server (localhost:8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── PATCH: Fix the hardcoded cuda bug in se_extractor ──────────────
def patch_se_extractor():
    """
    OpenVoice's se_extractor.py hardcodes device='cuda' for Whisper.
    This patches it at runtime to use CPU if no GPU is available.
    """
    extractor_path = Path("openvoice/se_extractor.py")
    if not extractor_path.exists():
        return  # Not in OpenVoice folder, skip

    content = extractor_path.read_text()
    if 'device="cuda"' in content and DEVICE == "cpu":
        patched = content.replace(
            'device="cuda", compute_type="float16"',
            'device="cpu", compute_type="int8"'
        )
        extractor_path.write_text(patched)
        print("[OK] Patched se_extractor.py for CPU usage")


def _try_convert_to_wav(input_path: Path, output_path: Path) -> Optional[Path]:
    """
    Best-effort conversion to mono 22050Hz WAV using ffmpeg.
    Returns the output path if conversion succeeded, otherwise None.
    """
    try:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(input_path),
                "-ar",
                "22050",
                "-ac",
                "1",
                str(output_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        return output_path
    except Exception:
        return None


def resolve_voice_sample() -> str:
    """
    Prefer WAV inside OpenVoice/. If only an MP4 is available, try to convert
    it to `OpenVoice/my_voice.wav` (requires ffmpeg) and use the WAV.
    """
    candidates: list[Path] = []

    if VOICE_SAMPLE_ENV:
        candidates.append(Path(VOICE_SAMPLE_ENV))

    candidates.extend(
        [
            OPENVOICE_DIR / "my_voice.wav",
            OPENVOICE_DIR / "my_voice.mp4",
            SCRIPT_DIR / "my_voice.wav",
            SCRIPT_DIR / "my_voice.mp4",
        ]
    )

    existing = next((p for p in candidates if p.exists()), None)
    if existing is None:
        return str(OPENVOICE_DIR / "my_voice.wav")

    if existing.suffix.lower() == ".wav":
        return str(existing)

    if existing.suffix.lower() in {".mp4", ".m4a", ".webm", ".mov"}:
        target_wav = OPENVOICE_DIR / "my_voice.wav"
        converted = _try_convert_to_wav(existing, target_wav)
        if converted is not None and converted.exists():
            print(f"[OK] Converted voice sample to WAV: {converted}")
            return str(converted)
        print(
            "[WARN] Voice sample is an MP4/container and ffmpeg conversion failed. "
            "Install ffmpeg or provide `my_voice.wav` in the OpenVoice folder."
        )
        return str(existing)

    return str(existing)


VOICE_SAMPLE = resolve_voice_sample()

# ══════════════════════════════════════════════════════════════════
# HARDCODED SMART TEXTS (fallback if dynamic generation fails)
# ══════════════════════════════════════════════════════════════════
SMART_TEXTS: dict[str, list[str]] = {
    "home": [
        "Welcome! I'm Manogyna, an AI and ML engineer who turns complex problems into elegant solutions. I specialize in GenAI, workflow automation, and full-stack delivery. Fair warning — I'm dangerously good at making machines think.",
        "Hey there! Manogyna here — an AI engineer with a passion for building things that actually work. From GenAI pipelines to full-stack apps, I bring both depth of knowledge and a healthy obsession with clean code.",
        "Good to have you here! I'm Manogyna, where machine learning meets real-world impact. I work across GenAI, automation, and product delivery — basically I speak both Python and business fluently.",
    ],
    "projects": [
        "These are my projects — each one built with obsessive attention to detail and an unhealthy amount of enthusiasm. From GenAI pipelines to full-stack apps, I don't just ship code, I ship experiences.",
        "Every project here solves a real problem. I specialize in GenAI and automation, and these builds showcase what happens when strong ML knowledge meets product thinking. Spoiler: good things happen.",
        "Welcome to my project showcase! Each of these started with a problem worth solving and ended with a solution worth showing. AI, automation, full-stack — yes, I did build all of this.",
    ],
    "skills": [
        "My skill set is like a Swiss army knife — except every tool actually works. Machine learning, cloud architecture, full-stack development — yes, all of it, and I genuinely enjoy every bit of it.",
        "From training neural networks to deploying production systems, my skills span the full AI and engineering stack. I know the theory, I've done the work, and I can explain both without putting you to sleep.",
        "Think of my skills as layers — strong ML foundations at the core, GenAI expertise on top, and full-stack delivery wrapping it all together. It took years to build, and it's still growing.",
    ],
    "contact": [
        "Want to build something amazing together? My inbox is open, my coffee is hot, and I have exactly the right amount of enthusiasm for brilliant new ideas. Let's talk!",
        "Reaching out is the best decision you'll make today — statistically speaking. I'm always open to interesting projects, collaborations, or just a good conversation about AI. Go ahead, say hello!",
        "Whether you have a project in mind or just want to connect, I'd love to hear from you. I respond fast, think faster, and bring strong AI and engineering expertise to every conversation.",
    ],
    "default": [
        "Hi there! I'm Manogyna, an AI engineer with deep expertise in GenAI and machine learning. I build systems that are smart, scalable, and surprisingly fun to work with — much like myself.",
        "Welcome to my portfolio! I'm Manogyna — I spend my days building intelligent systems and my evenings wondering if they're judging me. Strong background in AI, ML, and full-stack engineering.",
        "Thanks for stopping by! I'm Manogyna, an AI and ML engineer who genuinely loves the craft. From model training to product delivery, I bring knowledge, creativity, and maybe too much caffeine.",
    ],
}


def get_hardcoded_text(page_context: str) -> str:
    key = page_context.lower()
    if key not in SMART_TEXTS:
        key = "default"
    return random.choice(SMART_TEXTS[key])


def _groq_chat_completion(prompt: str) -> str:
    """
    Minimal Groq API call using standard library only.
    Requires GROQ_API_KEY in environment.
    """
    body = {
        "model": "llama3-8b-8192",
        "max_tokens": 150,
        "temperature": 0.9,
        "messages": [
            {
                "role": "system",
                "content": "You are writing short, witty, spoken introductions for a portfolio website. Be warm, confident, and slightly humorous. Always highlight strong technical expertise naturally.",
            },
            {"role": "user", "content": prompt},
        ],
    }

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    return data["choices"][0]["message"]["content"].strip()


async def get_text_for_page(page_context: str) -> str:
    """
    Dynamic-first (Groq), fallback to SMART_TEXTS if Groq is not configured or fails.
    """
    if not GROQ_API_KEY:
        return get_hardcoded_text(page_context)

    prompt = f"""Generate a short voice introduction (3-4 sentences, max 60 words) for Manogyna's portfolio website.
The visitor is on the '{page_context}' section.

Rules:
- Warm, confident, slightly humorous tone
- Naturally highlight strong AI/ML, GenAI, automation, full-stack knowledge
- Sound natural when spoken aloud — no lists or bullet points
- Vary the opening, do not always start with Hello or Hi
- Return ONLY the spoken text, nothing else"""

    try:
        loop = asyncio.get_event_loop()
        text = await loop.run_in_executor(None, lambda: _groq_chat_completion(prompt))
        if text:
            return text
        return get_hardcoded_text(page_context)
    except Exception as e:
        print(f"[WARN] Groq failed ({type(e).__name__}): {e} — using hardcoded fallback")
        return get_hardcoded_text(page_context)


# ── LOAD MODELS ────────────────────────────────────────────────────
print(f"[DEVICE] Using: {DEVICE}")
print("[LOADING] Loading OpenVoice V2 models...")

# Patch CUDA hardcode before importing
patch_se_extractor()

from openvoice import se_extractor
from openvoice.api import ToneColorConverter
from melo.api import TTS as MeloTTS

# Load tone color converter (does the actual voice cloning)
converter_config = str(Path(CHECKPOINTS_DIR) / "converter" / "config.json")
converter_ckpt   = str(Path(CHECKPOINTS_DIR) / "converter" / "checkpoint.pth")

if not Path(converter_ckpt).exists():
    raise FileNotFoundError(
        f"Checkpoint not found: {converter_ckpt}\n"
        "Download from: https://myshell-public-repo-host.s3.amazonaws.com/openvoice/checkpoints_v2_0417.zip\n"
        "Extract to the OpenVoice folder as 'checkpoints_v2/'"
    )

tone_converter = ToneColorConverter(converter_config, device=DEVICE)
tone_converter.load_ckpt(converter_ckpt)

# Load MeloTTS as the base English speaker
base_tts = MeloTTS(language="EN", device=DEVICE)
speaker_ids = base_tts.hps.data.spk2id

# Use EN-Default as base voice (will be overridden by your cloned tone)
base_speaker_id = speaker_ids["EN-Default"]

# Load base speaker embedding
base_se = torch.load(
    str(Path(CHECKPOINTS_DIR) / "base_speakers" / "ses" / "en-default.pth"),
    map_location=DEVICE
)

print("[READY] Models loaded! Server ready.")


# ── CLONE YOUR VOICE TONE ──────────────────────────────────────────
def get_target_voice_embedding():
    """Extract tone color embedding from your voice sample."""
    if not Path(VOICE_SAMPLE).exists():
        raise FileNotFoundError(
            f"Voice sample not found: '{VOICE_SAMPLE}'\n"
            "Put `my_voice.wav` (preferred) or `my_voice.mp4` inside the `OpenVoice/` folder, "
            "or set the VOICE_SAMPLE environment variable to an absolute path."
        )
    target_se, _ = se_extractor.get_se(
        VOICE_SAMPLE,
        tone_converter,
        vad=True       # voice activity detection — filters silence
    )
    return target_se


# Extract your voice embedding once at startup
print("[VOICE] Extracting your voice tone from sample...")
try:
    target_se = get_target_voice_embedding()
    print("[OK] Voice cloned successfully!")
except FileNotFoundError as e:
    print(f"[WARN] {e}")
    print("   Server will start but /speak will fail until a voice sample is available")
    target_se = None


# ── API ────────────────────────────────────────────────────────────
class SpeakRequest(BaseModel):
    text: str = ""                    # leave empty to auto-generate
    speed: float = 1.0                # 0.8 = slower, 1.0 = normal, 1.2 = faster
    page_context: str = "default"     # home | projects | skills | contact | default


@app.post("/speak")
async def speak(req: SpeakRequest):
    """Convert text to speech in your cloned voice. Returns WAV audio."""

    global target_se
    if target_se is None:
        # Try loading voice sample again in case it was added after startup
        try:
            target_se = get_target_voice_embedding()
        except FileNotFoundError:
            raise HTTPException(
                status_code=400,
                detail=f"Voice sample '{VOICE_SAMPLE}' not found. "
                       "Put `my_voice.wav` (preferred) or `my_voice.mp4` in `OpenVoice/`."
            )

    if not req.text.strip():
        # Dynamic-first, fallback to SMART_TEXTS
        req_text = await get_text_for_page(req.page_context)
    else:
        req_text = req.text.strip()

    if not req_text:
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    # Step 1: Generate base speech with MeloTTS
    base_tts.tts_to_file(
        req_text,
        speaker_id=base_speaker_id,
        output_path=OUTPUT_TEMP,
        speed=req.speed
    )

    # Step 2: Apply YOUR voice tone on top of the base speech
    cloned_buffer = io.BytesIO()
    tone_converter.convert(
        audio_src_path=OUTPUT_TEMP,
        src_se=base_se,
        tgt_se=target_se,
        output_path=cloned_buffer,
        message=""    # removes the @MyShell watermark string
    )

    cloned_buffer.seek(0)
    return StreamingResponse(
        cloned_buffer,
        media_type="audio/wav",
        headers={"Content-Disposition": "inline; filename=speech.wav"}
    )


@app.post("/reload-voice")
async def reload_voice():
    """Reload voice embedding — call this after replacing my_voice.wav."""
    global target_se
    try:
        target_se = get_target_voice_embedding()
        return {"status": "success", "message": "Voice reloaded from my_voice.wav"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/health")
async def health():
    return {
        "status": "ready",
        "device": DEVICE,
        "voice_sample": VOICE_SAMPLE,
        "voice_loaded": target_se is not None,
        "model": "openvoice-v2 + melotts"
    }


@app.get("/")
async def root():
    return {
        "message": "OpenVoice V2 Clone Server",
        "endpoints": {
            "POST /speak":          "{'text': 'Hello!', 'speed': 1.0}",
            "POST /reload-voice":   "Reload my_voice.wav after replacing it",
            "GET  /health":         "Check server status"
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=PORT)

