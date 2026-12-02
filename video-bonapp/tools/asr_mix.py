import sys, json, numpy as np, soundfile as sf, sherpa_onnx, scipy.signal as ss
S, wav = sys.argv[1], sys.argv[2]
m = f"{S}/models/sherpa-onnx-whisper-small"
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{m}/small-encoder.int8.onnx", decoder=f"{m}/small-decoder.int8.onnx", tokens=f"{m}/small-tokens.txt", language="fr", task="transcribe", num_threads=4)
a, sr = sf.read(wav, dtype="float32")
if a.ndim > 1: a = a.mean(1)
a = ss.resample_poly(a, 16000, sr).astype("float32")
T = json.load(open(f"{S}/video/timings.json"))
for l in T["lines"]:
    seg = a[int((l["start"]-0.05)*16000):int((l["end"]+0.1)*16000)]
    st = rec.create_stream(); st.accept_waveform(16000, seg); rec.decode_stream(st)
    print(f"{l['id']:4} | {' '.join(w['w'] for w in l['words']):<66} | {st.result.text.strip()}")
