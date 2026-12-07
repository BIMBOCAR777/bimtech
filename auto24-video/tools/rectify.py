import numpy as np, cv2
def rect_maps(at, bt, ab, bb, Hr, box, out_w, out_h):
    """box=(bx,by,bw,bh) in rectified (u,v) space -> maps for cv2.remap of size out_h x out_w"""
    bx, by, bw, bh = box
    u = bx + (np.arange(out_w, dtype=np.float64) + 0.5) * bw / out_w - 0.5
    v = by + (np.arange(out_h, dtype=np.float64) + 0.5) * bh / out_h - 0.5
    T = at * u + bt; B = ab * u + bb
    mx = np.broadcast_to(u[None, :], (out_h, out_w)).astype(np.float32)
    my = (T[None, :] + (v[:, None] / Hr) * (B - T)[None, :]).astype(np.float32)
    return mx, my
