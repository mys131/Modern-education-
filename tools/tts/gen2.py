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
import diac  # noqa: E402
import lexicon  # noqa: E402
import normalize  # noqa: E402

VERSE = re.compile(r'﴿[^﴾]*﴾')
EN = re.compile(r"[A-Za-z][A-Za-z'’\-]*(?:[ ,.:;!?()/]+[A-Za-z][A-Za-z'’\-]*)*[.!?]?")
SEG_GAP = 0.06
SPOKEN = {}  # {page: {'scene.caption': text the voice reads instead of the caption ('' = silent)}}, see spoken.json below
DIAC = False  # --diac: marks from the CATT model instead of Piper's own diacritizer


AR = '\u0621-\u064a'
EN_SHORT = {'an', 'as', 'if', 'or', 'is', 'am', 'at', 'on', 'in', 'of', 'to', 'by', 'he', 'we', 'it', 'no', 'up', 'be', 'do', 'go'}
EN_ONES = ('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen '
           'seventeen eighteen nineteen').split()
EN_TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


SUFFIX = {'er': 'E R', 'ly': 'L Y', 'ed': 'E D'}  # word endings are spelled out


def en_num(n):
    if n < 20:
        return EN_ONES[n]
    if n < 100:
        return EN_TENS[n // 10] + ('-' + EN_ONES[n % 10] if n % 10 else '')
    if n < 1000:
        return EN_ONES[n // 100] + ' hundred' + (' and ' + en_num(n % 100) if n % 100 else '')
    return en_num(n // 1000) + ' thousand' + (' ' + en_num(n % 1000) if n % 1000 else '')


def english(t):
    """Numbers, signs and quotation marks of an English sentence, so one English voice reads all of it."""
    t = re.sub(r"(?<![A-Za-z])['‘]|['’](?![A-Za-z])", '', t)
    t = re.sub(r'(?<=\d),(?=\d{3})', '', t)
    t = re.sub(r'(?<![\w-])-(?=[a-z]{1,3}\b)', '', t)  # endings: -s, -ing
    t = re.sub(r'\b(\d{1,2}):(\d\d)\b', lambda m: en_num(int(m.group(1))) + ' ' +
               ("o'clock" if m.group(2) == '00' else ('oh ' if m.group(2)[0] == '0' else '') + en_num(int(m.group(2)))), t)
    t = re.sub(r'\b(1[1-9]|20)(\d\d)\b', lambda m: en_num(int(m.group(1) + m.group(2))) if m.group(1) == '20' and m.group(2) < '10'
               else en_num(int(m.group(1))) + ' ' + ('hundred' if m.group(2) == '00' else ('oh ' if m.group(2)[0] == '0' else '') + en_num(int(m.group(2)))), t)
    t = re.sub(r'\d{1,6}', lambda m: ' ' + en_num(int(m.group(0))) + ' ', t)
    t = re.sub(r'\b(\w+(?:[ -]\w+)?) +(?=\1\b)', '', t)  # "50 fifty" is said once
    for x, y in (('°C', ' degrees Celsius '), ('%', ' percent '), ('&', ' and '), ('→', ', '), ('✓', ''), ('=', ' means '), ('+', ' plus ')):
        t = t.replace(x, y)
    t = re.sub(r'\s+[–—-]\s+', ', ', t)
    t = re.sub(r'(?<=[A-Za-z])[–—](?=[A-Za-z])', ', ', t)
    t = re.sub(r'\s+([,.!?;:])', r'\1', t)
    return re.sub(r' {2,}', ' ', t)


def signs(t):
    """Program code and Arabic word formulas inside an Arabic caption."""
    t = re.sub(r'(?<=\d)\s+%\s+(?=\d)', ' باقي القسمة على ', t)
    t = re.sub(r'(?<=\d)\s*\*\*\s*(?=\d)', ' أس ', t)
    t = re.sub(r'(?<=\d)\s*\*\s*(?=\d)', ' ضرب ', t)
    for x, y in ((r'\*\*', 'علامة الأس'), (r'\*', 'علامة الضرب'), ('/', 'علامة القسمة'), ('-', 'علامة الطرح'), ('%', 'علامة الباقي')):
        t = re.sub(r'(?<=\sو)' + x + r'(?=\s)', y, t)
    for x, y in (('!=', 'لا يساوي'), ('==', 'يساوي مرتين'), ('>=', 'أكبر من أو يساوي'), ('<=', 'أصغر من أو يساوي')):
        t = t.replace(x, ' ' + y + ' ')
    t = re.sub('(?<=[%s])\\s+[−–-]\\s+(?=[%s])' % (AR, AR), lambda m: ' ناقص ' if '−' in m.group(0) else m.group(0), t)
    return t.replace('نسمة/كم²', 'نسمة في الكيلومتر المربع')


def segments(text):
    # everything after the last Arabic letter is one English sentence when it has three words or more
    k = max([m.end() for m in re.finditer('[%s][؟:.،!]*' % AR, text)] or [0])
    tail = text[k:]
    if len(re.findall(r"[A-Za-z']{2,}", tail)) >= 3 and not re.search(r'[()\[\]]\s*$|[<>*_]{2}|["\[]', tail.replace('___', '')):
        text = signs(text[:k]) + ' ' + english(tail)
    else:
        text = signs(text)
    text = re.sub(r'(?:(?:و?قال|و?يقول)\s+(?:الله\s+)?تعالى|في\s+قوله\s+تعالى|قوله\s+تعالى)\s*:?\s*(?=﴿)', '', text)
    text = VERSE.sub(' ', text)
    text = re.sub(r'«\s*[\d٠-٩]+\s*[-–]\s*[\d٠-٩]+\s*', '«', text)  # lesson number like 1-4 in a title
    text = normalize.pre(text)  # thousands, ranges, units, years, sin/cos
    out, i = [], 0
    for m in EN.finditer(text):
        s = m.group(0)
        w = s.strip('.!? ')
        if w not in EN_SHORT and w not in SUFFIX and not (w == 'He' and 'She' in text) and (len(re.sub('[^A-Za-z]', '', s)) < 3 or not re.search('[a-z]{2}', s)):
            continue  # formulas and single letters: the Arabic normalizer reads them
        if m.start() > i:
            out.append(('ar', text[i:m.start()]))
        out.append(('en', SUFFIX.get(w, s)))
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
            say = SPOKEN.get(os.path.basename(page), {}).get('%d.%d' % (si, ci))
            segs = segments(text if say is None else say)
            if DIAC:
                segs = [(l, diac.diacritize(x) if l == 'ar' else x) for l, x in segs]
            if not segs:
                # A caption that is only a Quran verse stays silent (a zero-length
                # clip), so the player does not fall back to the device voice.
                row.append([round(pos, 3), 0, gen.fnv(text)] if VERSE.search(text) or say is not None else None)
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
    ap.add_argument('--diac', action='store_true')
    ap.add_argument('--log', default=os.path.join(HERE, 'last-run.tsv'))
    ap.add_argument('pages', nargs='+')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    # Optional spoken.json next to the marks: captions whose verses, hadith and examples stay on screen only
    f = os.path.join(os.path.dirname(os.environ.get('TTS_MARKS') or ''), 'spoken.json')
    if os.environ.get('TTS_MARKS') and os.path.exists(f):
        with open(f, encoding='utf8') as fh:
            SPOKEN.update(json.load(fh))
    voices = {'ar': gen.PiperVoice.load(a.voice), 'en': gen.PiperVoice.load(a.en_voice)}
    if a.diac:
        global DIAC
        DIAC = True
        voices['ar'].use_tashkeel = False
        gen.MIN_SCALE = 1.0  # natural speed: the player waits for long clips
    with open(a.log, 'w', encoding='utf8') as log:
        for p in a.pages:
            print(p, json.dumps(make_page(voices, p, a.out, log)))


if __name__ == '__main__':
    main()
