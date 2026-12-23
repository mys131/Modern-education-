"""Full diacritics for the Arabic parts of a caption, with the CATT model (Apache-2.0, pip install catt-tashkeel).

Piper's own diacritizer makes many mistakes (it reads عُمان as عَمّان), so the text is given to Piper already marked:
- each sentence goes to CATT on its own, and the punctuation is put back;
- marks written by hand in lexicon.py are kept;
- STEMS corrects words CATT gets wrong, keeping the case ending it chose;
- the last word of a sentence loses its short ending, the way people read aloud.
"""
import os
import re

M = '\u064b-\u0652\u0670'
AR = '\u0621-\u064a'
WORD = re.compile('[%s][%s%s]*' % (AR, AR, M))

# stem (letters only) -> stem with marks; the mark of its last letter comes from the sentence
STEMS = {
    'عمان': 'عُمَان', 'قطاع': 'قِطَاع', 'بنية': 'بُنْيَة', 'عينة': 'عَيِّنَة', 'هرم': 'هَرَم', 'مساحة': 'مِسَاحَة',
    'عمالة': 'عَمَالَة', 'مناخ': 'مُنَاخ', 'تعداد': 'تَعْدَاد', 'سجلات': 'سِجِلَّات', 'ضيق': 'ضَيِّق', 'خدمات': 'خِدْمَات',
    'عمرية': 'عُمْرِيَّة', 'طوال': 'طَوَال', 'ممثل': 'مُمَثِّل', 'إلكترونيا': 'إِلِكْتُرُونِيًّا', 'أولي': 'أَوَّلِيّ', 'ثانوي': 'ثَانَوِيّ',
    'يساوي': 'يُسَاوِي', 'زائد': 'زَائِدْ', 'ناقص': 'نَاقِصْ', 'سن': 'سِنّ', 'نزول': 'نُزُول', 'صفر': 'صِفْر', 'عشرية': 'عَشْرِيَّة', 'عشري': 'عَشْرِيّ', 'دقات': 'دَقَّات', 'أذين': 'أُذَيْن', 'بطين': 'بُطَيْن',
    'كليتين': 'كُلْيَتَيْنِ', 'كليتان': 'كُلْيَتَانِ', 'رئتان': 'رِئَتَانِ', 'رئتين': 'رِئَتَيْنِ', 'يضخ': 'يَضُخّ', 'تعين': 'تُعِين',
    'يدرس': 'يَدْرُس', 'تدرس': 'تَدْرُس', 'ندرس': 'نَدْرُس', 'يحصل': 'يَحْصُل', 'تحصل': 'تَحْصُل', 'نحصل': 'نَحْصُل', 'مسن': 'مُسِنّ', 'مئة': 'مِئَة', 'مئتين': 'مِئَتَيْنِ', 'نسمة': 'نَسَمَة',
}
PREFIX = ('وال', 'فال', 'بال', 'كال', 'ولل', 'ال', 'لل', 'و', 'ف', 'ب', 'ل', 'ك')
SHORT = 'ًٌٍَُِْ'
_model = _old = None


def bare(w):
    return re.sub('[%s]' % M, '', w)


def _split(w):
    """[(letter, marks), ...]"""
    return re.findall('([%s])([%s]*)' % (AR, M), w)


def _fix(w):
    b = bare(w)
    cut = 0 if b in STEMS else next((len(p) for p in PREFIX if b.startswith(p) and b[len(p):] in STEMS and (len(p) > 1 or len(b) > 4)), None)
    if cut is None:
        return w
    old, new = _split(w), _split(STEMS[b[cut:]])
    head = ''.join(a + m for a, m in old[:cut])
    if cut >= 2 and b[cut - 2:cut] in ('ال', 'لل') and new[0][0] in 'تثدذرزسشصضطظلن' and 'ّ' not in new[0][1]:
        new[0] = (new[0][0], 'ّ' + new[0][1])
    end = ''.join(c for c in old[-1][1] if c in SHORT)
    keep = ''.join(c for c in new[-1][1] if c not in SHORT) or ('ّ' if 'ّ' in new[-1][1] else '')
    last = new[-1][1] if any(c in SHORT for c in new[-1][1]) or new[-1][0] in 'اىي' and not new[-1][1] else keep + end
    return head + ''.join(a + m for a, m in new[:-1]) + new[-1][0] + last


def _merge(author, w):
    """Marks typed by the writer of the lesson (خفّضا، يُجرى) win over the model's."""
    out = []
    for (a, m), (_, n) in zip(_split(author), _split(w)):
        if a == 'ه' and author == 'يُظهر':
            n = 'ِ'
        elif any(c in SHORT for c in m):
            n = m if 'ّ' in m or 'ّ' not in n else 'ّ' + m
        elif 'ّ' in m and 'ّ' not in n:
            n = 'ّ' + (n if n and n != 'ْ' else 'َ')
        out.append(a + n)
    return ''.join(out)


def _shadda(w):
    """CATT sometimes writes a shadda without its vowel (الدّمِ); the voice needs the vowel."""
    p = _split(w)
    for i in range(len(p) - 1):
        if p[i][1] == 'ّ':
            nxt = p[i + 1]
            p[i] = (p[i][0], 'ّ' + ('ُ' if nxt == ('و', '') else 'ِ' if nxt == ('ي', '') else 'َ'))
    return ''.join(a + m for a, m in p)


def _by_hand(w):
    return len(re.findall('[ًٌٍَُِْ]', w)) * 2 >= len(bare(w)) > 1


def _pause(w):
    """Ending of the last word before a stop: no short vowel or tanween (اً is kept)."""
    if re.search('ًا$|اً$|ًى$', w):
        return w
    return re.sub('[ًٌٍَُِ]+$', '', w)


def _piper(s):
    global _old
    if _old is None:
        from piper_tts.tashkeel import TashkeelDiacritizer
        _old = TashkeelDiacritizer()
    return _old(s)


def _sentence(s):
    global _model
    words = WORD.findall(s)
    if not words:
        return s
    if _model is None:
        from catt_tashkeel import CATTEncoderDecoder
        _model = CATTEncoderDecoder()
    res = _model.do_tashkeel(' '.join(map(bare, words)), verbose=False).split()
    if [bare(x) for x in res] != [bare(x) for x in words]:
        return _piper(s)  # letters changed: use Piper's own marks for this sentence
    out = []
    for w, r in zip(words, res):
        out.append(w if _by_hand(w) else _shadda(_merge(w, _fix(r))))
    if out[0].endswith('ِ') and (bare(out[0]).startswith('ال') or out[0].endswith('ةِ')) and not _by_hand(words[0]) \
            and (bare(out[0]) in STEMS or bare(out[0])[0] not in 'بلكو'):
        out[0] = out[0][:-1] + 'ُ'  # the sentence starts with its subject
    if bare(words[0]) == 'أي' and '؟' in s and len(out) > 1:
        out[0] = 'أَيُّ'
        out[1] = re.sub('[ًٌٍَُِْ]*$', 'ٍ', out[1])
    for i in range(len(out) - 1):
        if bare(out[i + 1]).startswith('ال'):
            if bare(out[i]) == 'من' and out[i].startswith('مِ'):
                out[i] = 'مِنَ'
            elif out[i].endswith('ْ') and bare(out[i])[-1] not in 'وي':
                out[i] = out[i][:-1] + 'ِ'
    for i in range(len(out) - 1):
        if bare(out[i]) in ('عام', 'سنة') and bare(out[i + 1]) in ('ألف', 'ألفين'):
            out[i] = _pause(out[i]) + 'َ'
    for i in range(len(out)):  # numbers are read without tanween: خمسة، مئة، ألف
        if re.sub('^و', '', bare(out[i])) in _NUM and out[i][-1] in 'ًٌٍ':
            out[i] = _pause(out[i])
    if not _by_hand(words[-1]) and bare(out[-1]) not in ('هو', 'هي', 'هما', 'ثم', 'أن', 'إن'):
        out[-1] = _pause(out[-1])
    it = iter(out)
    return WORD.sub(lambda m: next(it), s)


# Number words agree with the counted noun: خمس عشرة سنة، ستين ألف نسمة، مئتي نسمة
_FEM = {'ثلاثة': 'ثلاث', 'أربعة': 'أربع', 'خمسة': 'خمس', 'ستة': 'ست', 'سبعة': 'سبع', 'ثمانية': 'ثماني', 'تسعة': 'تسع'}
_UNITS = 'نسمة|سنة|درجة|ساعة|دقيقة|ثانية|مرة|متر|كيلومتر|سنتيمتر|مليمتر|غرام|كيلوغرام|لتر|ريال|شخص|طالب|كتاب|يوم|عام|صفحة'
_ONE = '|'.join(_FEM)
_PL = 'سنوات|مرات|ساعات|درجات|دقائق|ثوان|كلمات|جمل|نقاط|بنات|طالبات|خطوات'


_NUM = {'صفر', 'واحد', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'مئة', 'ألف'}


def agree(t):
    t = t.replace('عدّ شامل', 'عَدٌّ شَامِلٌ')
    t = re.sub(r'(?<![%s])(%s) عشر (?=(?:نسمة|سنة|درجة|ساعة|دقيقة|ثانية|مرة|كلمة|صفحة|نقطة|خطوة)(?![%s]))' % (AR, _ONE, AR), lambda m: _FEM[m.group(1)] + ' عشرة ', t)
    t = re.sub(r'(?<![%s])(%s)(?= و(?:عشرين|ثلاثين|أربعين|خمسين|ستين|سبعين|ثمانين|تسعين) (?:نسمة|سنة|درجة|ساعة|دقيقة|ثانية|مرة|كلمة|صفحة|نقطة)(?![%s]))' % (AR, _ONE, AR), lambda m: _FEM[m.group(1)], t)
    t = re.sub(r'(?<![%s])(%s)(?= (?:%s)(?![%s]))' % (AR, _ONE, _PL, AR), lambda m: _FEM[m.group(1)], t)
    t = re.sub(r'ألفًا(?= (?:%s)(?![%s]))' % (_UNITS, AR), 'ألف', t)
    return re.sub(r'مئتين(?= (?:%s)(?![%s]))' % (_UNITS, AR), 'مِئَتَيْ', t)


def _hand():
    """tashkeel.tsv: text as gen2.segments gives it <tab> the same text marked by hand."""
    out = {}
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tashkeel.tsv')
    if os.path.exists(p):
        for line in open(p, encoding='utf8'):
            if '\t' in line:
                a, b = line.rstrip('\n').split('\t')
                out[a] = b
    return out


HAND = _hand()
DAGGER = [('هَذ', 'هَاذ'), ('ذَلِك', 'ذَالِك'), ('لَكِن', 'لَاكِن'), ('هَؤُلَ', 'هَاؤُلَ'), ('أُولَئ', 'أُلَائ'), ('إِلَه', 'إِلَاه'),
          ('الرَّحْمَن', 'الرَّحْمَان'), ('اللَّه', 'اللَّاه'), ('لِلَّه', 'لِلَّاه')]
SUN = 'تثدذرزسشصضطظلن'


def say(t):
    """Spelling that makes espeak (inside Piper) produce the right sounds; checked on its phonemes."""
    t = re.sub('([ًٌٍَُِْ])ّ', 'ّ\\1', t)          # shadda first, or the vowel after it is lost
    for a, b in DAGGER:                                   # written without their long aa
        a, b = (re.sub('([ًٌٍَُِْ])ّ', 'ّ\\1', x) for x in (a, b))
        t = t.replace(a, b)
    t = re.sub('ة[َُِْ]?(?=\\s*(?:[.،:؛!؟]|$))', 'هْ', t)     # صحيحة at a stop ends in h, not t
    t = re.sub('الِا(?=[%s])' % AR, 'الِ', t)              # الاقتصاد
    t = re.sub('لِلِا(?=[%s])' % AR, 'لِلِ', t)
    t = re.sub('(?<![%s%s])((?:[وف]َ)?)بِال(?:ْ)?(?=[%s]ّ)' % (AR, M, SUN), '\\1بِ', t)
    t = re.sub('(?<![%s%s])((?:[وف]َ)?)بِالْ?' % (AR, M), '\\1بِلْ', t)
    # after a word that ends in a vowel the alif of ال is silent
    t = re.sub('(?<=[َُِاىيو]) الْ?(?=[%s]ّ)' % SUN, ' ', t)
    t = re.sub('(?<=[َُِاىيو]) الْ?(?=[%s])' % AR, ' لْ', t)
    t = re.sub(' لْ(?=[%s]ّ)' % SUN, ' ', t)
    t = re.sub('(?<=[َُِاىيو]) ال(?=[ِّ])', ' ل', t)           # الذي، الاقتصاد
    t = re.sub('(?<=[َُِاىيو]) ا(?=[%s]ْ)' % AR, ' ', t)     # عمان اعتمد
    return t


def diacritize(text):
    if text in HAND:
        return say(HAND[text])
    text = agree(text)
    return say(''.join(_sentence(p) for p in re.split('(?<=[.؟!:])', text)))
