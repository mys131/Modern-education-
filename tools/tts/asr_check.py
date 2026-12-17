"""Rough listening check: a speech recognizer (Whisper) transcribes each recorded
page and we compare it with what the voice was asked to say. A low error rate
means the words are clear; it can't judge how natural the voice sounds.

Usage: python3 tools/tts/asr_check.py audio tools/tts/last-run.tsv
"""
import collections
import os
import re
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import normalize  # noqa: E402


def plain(t):
    t = re.sub(r'[\u064b-\u0652\u0670\u0640]', '', t)
    t = re.sub(r'\d+', lambda m: ' ' + normalize.int_words(int(m.group(0))) + ' ', t.translate(normalize.AR_DIGITS))
    t = re.sub('[أإآٱ]', 'ا', t).replace('ة', 'ه').replace('ى', 'ي').replace('ؤ', 'و').replace('ئ', 'ي')
    t = re.sub(r'[^\u0621-\u064a\s]', ' ', t)
    return ' '.join(t.split())


def edits(a, b):
    prev = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        cur = [i]
        for j, y in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x != y)))
        prev = cur
    return prev[-1]


def main(audio_dir, log):
    from faster_whisper import WhisperModel
    want = collections.OrderedDict()
    for line in open(log, encoding='utf8'):
        parts = line.rstrip('\n').split('\t')
        want.setdefault(parts[0], []).append(parts[-1])
    model = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
    for stem, lines in want.items():
        pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(audio_dir, stem + '.mp3'),
                              '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], check=True, capture_output=True).stdout
        audio = np.frombuffer(pcm, dtype=np.float32)
        segs, _ = model.transcribe(audio, language='ar', beam_size=5,
                                   vad_filter=False, condition_on_previous_text=False)
        heard = ' '.join(s.text for s in segs)
        ref, hyp = plain(' '.join(lines)).split(), plain(heard).split()
        wer = edits(ref, hyp) / max(1, len(ref))
        cer = edits(list(''.join(ref)), list(''.join(hyp))) / max(1, len(''.join(ref)))
        print('== %s  words=%d  WER=%.1f%%  CER=%.1f%%' % (stem, len(ref), wer * 100, cer * 100))
        print('-- heard:', heard.strip())
        print()


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
