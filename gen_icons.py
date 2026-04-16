#!/usr/bin/env python3
"""PWA用アイコンを生成する"""
import struct, zlib, base64

def make_png(size, bg=(255,107,157), emoji_placeholder=True):
    """シンプルなPNGを生成（ピンク背景に✨）"""
    pixels = []
    cx, cy = size//2, size//2
    r = size * 0.45
    for y in range(size):
        row = []
        for x in range(size):
            dx, dy = x-cx, y-cy
            dist = (dx**2 + dy**2) ** 0.5
            if dist <= r:
                # グラデーション風
                t = dist / r
                pr = int(bg[0] * (1-t*0.3))
                pg = int(bg[1] * (1-t*0.2))
                pb = int(bg[2] * (1-t*0.1) + 80*t)
                row.extend([pr, pg, pb, 255])
            else:
                row.extend([255, 240, 250, 255])
        pixels.append(row)

    def pack_chunk(name, data):
        c = zlib.crc32(name + data) & 0xffffffff
        return struct.pack('>I', len(data)) + name + data + struct.pack('>I', c)

    raw = b''
    for row in pixels:
        raw += b'\x00' + bytes(row)
    compressed = zlib.compress(raw, 9)

    png = b'\x89PNG\r\n\x1a\n'
    png += pack_chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    png += pack_chunk(b'IDAT', compressed)
    png += pack_chunk(b'IEND', b'')
    return png

import os
os.makedirs('public', exist_ok=True)

for sz in [192, 512]:
    png = make_png(sz)
    with open(f'public/icon-{sz}.png', 'wb') as f:
        f.write(png)
    print(f'✅ icon-{sz}.png 生成完了')
