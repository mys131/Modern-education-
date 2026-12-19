"""Narration for lessons that mix Arabic with English, or quote Quran verses.

Same output as gen.py (audio/<page>.mp3 + audio/<page>.json), with two changes:
- English words and sentences are spoken by an English Piper voice; the Arabic
  around them stays with the Arabic voice. Short symbols like CO2 or H stay with
  the Arabic voice, which reads them the way Omani science classes do.
- Text inside Quran brackets (﴿ ... ﴾) is not spoken; the verse stays on screen.

Usage: python3 tools/tts/gen2.py --voice voices/ar.onnx --en-voice voices/en.onnx --out audio page.html ...
"""
import argparse
import json
import os
import re
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen  # noqa: E402
import lexicon  # noqa: E402
import normalize  # noqa: E402

VERSE = re.compile(r'﴿[^﴾]*﴾')
EN = re.compile(r"[A-Za-z][A-Za-z'’\-]*(?:[ ,.:;!?()/]+[A-Za-z][A-Za-z'’\-]*)*[.!?]?")
SEG_GAP = 0.06


def segments(text):
    text = re.sub(r'(?:(?:و?قال|و?يقول)\s+(?:الله\s+)?تعالى|في\s+قوله\s+تعالى|قوله\s+تعالى)\s*:?\s*(?=﴿)', '', text)
    text = VERSE.sub(' ', text)
    text = re.sub(r'«\s*[\d٠-٩]+\s*[-–]\s*[\d٠-٩]+\s*', '«', text)  # lesson number like 1-4 in a title
    text = normalize.pre(text)  # thousands, ranges, units, years, sin/cos
    out, i = [], 0
    for m in EN.finditer(text):
        s = m.group(0)
        if len(re.sub('[^A-Za-z]', '', s)) < 3 or not re.search('[a-z]{2}', s):
            continue  # formulas and single letters: the Arabic normalizer reads them
        if m.start() > i:
            out.append(('ar', text[i:m.start()]))
        out.append(('en', s))
        i = m.end()
    if i < len(text):
        out.append(('ar', text[i:]))
    res = []
    for lang, t in out:
        if lang == 'ar':
            t = normalize.normalize(lexicon.apply(t))
            if not re.search('[\u0621-\u064aA-Za-z0-9]', t):
                continue
        res.append((lang, t.strip()))
    return res


def speak_mixed(voices, segs, f):
    parts = []
    for lang, t in segs:
        v = voices[lang]
        a = gen.speak(v, t, f * (v.config.length_scale or 1.0))
        if len(a):
            parts += [a, np.zeros(int(SEG_GAP * v.config.sample_rate), dtype=np.float32)]
    return np.concatenate(parts[:-1]) if parts else np.zeros(0, dtype=np.float32)


def make_page(voices, page, outdir, log):
    rate = voices['ar'].config.sample_rate
    assert voices['en'].config.sample_rate == rate
    scenes = gen.scenes_of(page)
    stem = os.path.splitext(os.path.basename(page))[0]
    pcm, index, pos, cache = [], [], 0.0, {}
    stats = {'clips': 0, 'squeezed': 0, 'over': 0, 'en_parts': 0, 'verses_skipped': 0}
    for si, sc in enumerate(scenes):
        row, caps = [], sc['caps']
        for ci, (t, text) in enumerate(caps):
            nxt = caps[ci + 1][0] if ci + 1 < len(caps) else sc['dur']
            slot = max(0.5, nxt - t - gen.MARGIN)
            stats['verses_skipped'] += len(VERSE.findall(text))
            segs = segments(text)
            if not segs:
                # A caption that is only a Quran verse stays silent (a zero-length
                # clip), so the player does not fall back to the device voice.
                row.append([round(pos, 3), 0, gen.fnv(text)] if VERSE.search(text) else None)
                continue
            key = (tuple(segs), round(slot, 2))
            if key in cache:
                a, f = cache[key]
            else:
                f = 1.0
                a = speak_mixed(voices, segs, f)
                d = len(a) / rate
                if d > slot:
                    f = max(gen.MIN_SCALE, slot / d * 0.98)
                    a = speak_mixed(voices, segs, f)
                cache[key] = (a, f)
            d = len(a) / rate
            stats['clips'] += 1
            stats['en_parts'] += sum(1 for l, _ in segs if l == 'en')
            stats['squeezed'] += f < 1.0
            stats['over'] += d > slot + gen.MARGIN
            row.append([round(pos, 3), round(d, 3), gen.fnv(text)])
            pcm += [a, np.zeros(int(gen.GAP * rate), dtype=np.float32)]
            pos += d + gen.GAP
            log.write('%s\t%d.%d\tslot=%.1f\tdur=%.1f\tscale=%.2f\t%s\n' % (
                stem, si, ci, slot, d, f, ' | '.join('%s:%s' % s for s in segs)))
        index.append(row)
    audio = np.concatenate(pcm) if pcm else np.zeros(1, dtype=np.float32)
    wav = os.path.join(outdir, stem + '.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype('<i2').tobytes())
    mp3 = os.path.join(outdir, stem + '.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '22050',
                    '-codec:a', 'libmp3lame', '-b:a', '24k', mp3], check=True)
    os.remove(wav)
    with open(os.path.join(outdir, stem + '.json'), 'w', encoding='utf8') as fh:
        json.dump({'v': 1, 'c': index}, fh, ensure_ascii=False, separators=(',', ':'))
    stats['mp3_kb'] = round(os.path.getsize(mp3) / 1024)
    stats['length_s'] = round(len(audio) / rate)
    return stats


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', required=True)
    ap.add_argument('--en-voice', required=True)
    ap.add_argument('--out', default='audio')
    ap.add_argument('--log', default=os.path.join(HERE, 'last-run.tsv'))
    ap.add_argument('pages', nargs='+')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    voices = {'ar': gen.PiperVoice.load(a.voice), 'en': gen.PiperVoice.load(a.en_voice)}
    with open(a.log, 'w', encoding='utf8') as log:
        for p in a.pages:
            print(p, json.dumps(make_page(voices, p, a.out, log)))


if __name__ == '__main__':
    main()
