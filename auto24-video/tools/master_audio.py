# Mastering: +2.34 dB, look-ahead limiter at -1.3 dBFS run at 192 kHz (true-peak safe), back to 48 kHz.
# Result: -14 LUFS integrated, true peak <= -1 dBTP (social media standard).
import subprocess, re
GAIN_DB = 2.34
af = (f'volume={GAIN_DB}dB,aresample=192000:resampler=soxr:precision=28,'
      'alimiter=limit=0.861:attack=5:release=80:level=0:latency=1,aresample=48000:resampler=soxr:precision=28')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'render/mix_raw.wav', '-af', af, '-c:a', 'pcm_s24le', '-ar', '48000', '-ac', '2',
                'render/audio_final.wav'], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', 'render/audio_final.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                   capture_output=True, text=True).stderr
summ = r[r.rfind('Summary:'):]
I = re.search(r'I:\s+(-?[\d.]+) LUFS', summ).group(1); P = re.search(r'Peak:\s+(-?[\d.]+) dBFS', summ).group(1)
print(f'render/audio_final.wav: {I} LUFS integrated, true peak {P} dBFS')
