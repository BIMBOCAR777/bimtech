import subprocess, numpy as np
W, H = 720, 1280
def read_frames(path, k0, k1):
    """Return frames k0..k1 inclusive (exact frame numbers) as uint8 RGB array."""
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-vf', f"select='between(n\\,{k0}\\,{k1})'",
           '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    n = len(raw) // (W * H * 3)
    return np.frombuffer(raw[:n * W * H * 3], np.uint8).reshape(n, H, W, 3)
def nframes(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets',
                          '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', path],
                         capture_output=True, text=True).stdout.strip()
    return int(out)
