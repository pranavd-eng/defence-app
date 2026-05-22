#!/usr/bin/env python3
# Generates defence app icons (192x192 and 512x512)
from PIL import Image, ImageDraw, ImageFont
import os

os.makedirs('icons', exist_ok=True)

def make_icon(size):
    img = Image.new('RGB', (size, size), '#0a0a0f')
    draw = ImageDraw.Draw(img)
    
    # Outer border
    m = size // 16
    draw.rectangle([m, m, size-m-1, size-m-1], outline='#00ffb4', width=max(1, size//64))
    
    # Inner hexagon-ish shield shape
    cx, cy = size//2, size//2
    r = size * 0.35
    
    # Draw a shield outline using lines
    pts = [
        (cx, cy - r),
        (cx + r*0.75, cy - r*0.4),
        (cx + r*0.75, cy + r*0.2),
        (cx, cy + r),
        (cx - r*0.75, cy + r*0.2),
        (cx - r*0.75, cy - r*0.4),
    ]
    pts_int = [(int(x), int(y)) for x,y in pts]
    draw.polygon(pts_int, outline='#00ffb4', fill='#0a1a14')
    
    # D letter in centre
    font_size = size // 3
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', font_size)
    except:
        font = ImageFont.load_default()
    
    bbox = draw.textbbox((0,0), 'D', font=font)
    tw, th = bbox[2]-bbox[0], bbox[3]-bbox[1]
    draw.text((cx - tw//2, cy - th//2 - size//20), 'D', fill='#00ffb4', font=font)
    
    # Corner dots
    dot = max(2, size//48)
    corners = [(m+dot, m+dot),(size-m-dot-1,m+dot),(m+dot,size-m-dot-1),(size-m-dot-1,size-m-dot-1)]
    for (x,y) in corners:
        draw.ellipse([x-dot,y-dot,x+dot,y+dot], fill='#00ffb4')
    
    return img

for sz in [192, 512]:
    img = make_icon(sz)
    img.save(f'icons/icon-{sz}.png')
    print(f'Generated icon-{sz}.png')

print('Icons created successfully!')
