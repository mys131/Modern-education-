"""Makes recorded narration for lesson video pages.

For each page: reads the captions and their timing (extract.js), turns each
caption into readable Arabic (normalize.py + lexicon.py), speaks it with a free
Piper voice (automatic diacritics included), squeezes a clip slightly if it is
longer than the time its caption is on screen, and writes:

  audio/<page>.mp3   all clips of the page, one after another
  audio/<page>.json  where each clip starts in the mp3: c[scene][caption] = [start, length, hash]

narration.js plays the right clip when the page shows a caption.

Usage: python3 tools/tts/gen.py --voice voices/ar_JO-kareem-medium.onnx --out audio page1.html page2.html
"""
import argparse
import json
import os
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import lexicon  # noqa: E402
import normalize  # noqa: E402

try:
    from piper_tts import PiperVoice, SynthesisConfig  # noqa: E402
except ImportError:
    from piper import PiperVoice, SynthesisConfig  # noqa: E402

GAP = 0.15          # silence between clips in the mp3 (seconds)
MARGIN = 0.25       # a clip should end this long before the next caption
MIN_SCALE = 0.9     # never speed speech up more than this (lower = faster); the player waits for longer clips


def fnv(s):
    """Same 32-bit FNV-1a hash as narration.js, in base 36."""
    x = 0x811c9dc5
    for ch in s:
        for unit in _utf16_units(ch):
            x ^= unit
            x = (x * 0x01000193) & 0xffffffff
    return np.base_repr(x, 36).lower()


def _utf16_units(ch):
    b = ch.encode('utf-16-le')
    return [b[i] | (b[i + 1] << 8) for i in range(0, len(b), 2)]


def scenes_of(page):
    out = subprocess.run(['node', os.path.join(HERE, 'extract.js'), page],
                         check=True, capture_output=True, text=True).stdout
    return json.loads(out)


def speak(voice, text, scale):
    cfg = SynthesisConfig(length_scale=scale)
    chunks = [c.audio_float_array for c in voice.synthesize(text, syn_config=cfg)]
    if not chunks:
        return np.zeros(0, dtype=np.float32)
    a = np.concatenate(chunks)
    # trim leading/trailing near-silence
    nz = np.flatnonzero(np.abs(a) > 0.01)
    if len(nz):
        a = a[max(0, nz[0] - 200): nz[-1] + 400]
    return a


def make_page(voice, page, outdir, log):
    rate = voice.config.sample_rate
    base_scale = voice.config.length_scale or 1.0
    scenes = scenes_of(page)
    stem = os.path.splitext(os.path.basename(page))[0]
    pcm, index, pos = [], [], 0.0
    cache = {}
    stats = {'clips': 0, 'squeezed': 0, 'over': 0, 'speech': 0.0}
    for si, sc in enumerate(scenes):
        row = []
        caps = sc['caps']
        for ci, (t, text) in enumerate(caps):
            nxt = caps[ci + 1][0] if ci + 1 < len(caps) else sc['dur']
            slot = max(0.5, nxt - t - MARGIN)
            spoken = normalize.normalize(lexicon.apply(text))
            if not spoken.strip():
                row.append(None)
                continue
            key = (spoken, round(slot, 2))
            if key in cache:
                a, scale = cache[key]
            else:
                scale = base_scale
                a = speak(voice, spoken, scale)
                d = len(a) / rate
                if d > slot:
                    scale = max(MIN_SCALE * base_scale, base_scale * slot / d * 0.98)
                    a = speak(voice, spoken, scale)
                cache[key] = (a, scale)
            d = len(a) / rate
            stats['clips'] += 1
            stats['speech'] += d
            if scale < base_scale:
                stats['squeezed'] += 1
            if d > slot + MARGIN:
                stats['over'] += 1
            row.append([round(pos, 3), round(d, 3), fnv(text)])
            pcm.append(a)
            pcm.append(np.zeros(int(GAP * rate), dtype=np.float32))
            pos += d + GAP
            log.write('%s\t%d.%d\tslot=%.1f\tdur=%.1f\tscale=%.2f%s\t%s\n' % (
                stem, si, ci, slot, d, scale / base_scale, '\tOVER' if d > slot + MARGIN else '',
                _diacritized(voice, spoken)))
        index.append(row)
    audio = np.concatenate(pcm) if pcm else np.zeros(1, dtype=np.float32)
    wav = os.path.join(outdir, stem + '.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype('<i2').tobytes())
    mp3 = os.path.join(outdir, stem + '.mp3')
    # Speech needs little detail: mono 22 kHz at a constant 24 kbps keeps it clear,
    # and a constant bitrate lets the browser jump to each caption's clip exactly.
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '22050',
                    '-codec:a', 'libmp3lame', '-b:a', '24k', mp3], check=True)
    with open(os.path.join(outdir, stem + '.json'), 'w', encoding='utf8') as f:
        json.dump({'v': 1, 'c': index}, f, ensure_ascii=False, separators=(',', ':'))
    stats['mp3_kb'] = round(os.path.getsize(mp3) / 1024)
    stats['length_s'] = round(len(audio) / rate)
    return stats


def _diacritized(voice, text):
    try:
        if voice.tashkeel_diacritizier is not None:
            return voice.tashkeel_diacritizier(text)
    except Exception:
        pass
    return text


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', required=True)
    ap.add_argument('--out', default='audio')
    ap.add_argument('--log', default=os.path.join(HERE, 'last-run.tsv'))
    ap.add_argument('pages', nargs='+')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    voice = PiperVoice.load(a.voice)
    with open(a.log, 'w', encoding='utf8') as log:
        for p in a.pages:
            st = make_page(voice, p, a.out, log)
            print(p, json.dumps(st))
    for f in os.listdir(a.out):
        if f.endswith('.wav'):
            os.remove(os.path.join(a.out, f))


if __name__ == '__main__':
    main()
