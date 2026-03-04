# Voice Tour Setup

## Done

1. **OpenVoice install** – Updated `setup.py` to use `faster-whisper>=1.0` (av>=11), so PyAV works on Windows.
2. **Portfolio + voice server** – `npm run dev` starts the portfolio, API, and voice server together.
3. **VoiceTour behavior** – Tries OpenVoice at `http://localhost:8000/speak` first, falls back to browser TTS if the server is unavailable.

## Manual steps

### 1. Checkpoints

If `OpenVoice\\checkpoints_v2` is missing, download and extract:

```powershell
cd "c:\Users\Dell\Documents\Manogyna-portfolio\Manogyna (DESKTOP-OGHEH0Q)\OpenVoice"
Invoke-WebRequest -Uri "https://myshell-public-repo-host.s3.amazonaws.com/openvoice/checkpoints_v2_0417.zip" -OutFile "checkpoints_v2.zip" -UseBasicParsing
Expand-Archive -Path "checkpoints_v2.zip" -DestinationPath "." -Force
Remove-Item "checkpoints_v2.zip"
```

### 2. MeloTTS and unidic

If MeloTTS is installed, run:

```powershell
openvoice_env\Scripts\python.exe -m unidic download
```

If MeloTTS is missing:

```powershell
openvoice_env\Scripts\pip.exe install git+https://github.com/myshell-ai/MeloTTS.git
openvoice_env\Scripts\python.exe -m unidic download
```

### 3. PyTorch DLL error

If `torch` fails with "DLL load failed while importing _C", install the [Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe) and retry.

### 4. Start everything

```powershell
cd "c:\Users\Dell\Documents\Manogyna-portfolio\Manogyna (DESKTOP-OGHEH0Q)"
npm run dev
```

This will start:
- Vite (port 3000)
- API server
- Voice server (port 8000)

When both are running, **Play tour** will use your cloned voice. If the voice server is not available, it will fall back to the browser’s speech synthesis.
