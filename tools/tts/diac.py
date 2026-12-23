"""Full diacritics for the Arabic parts of a caption, with the CATT model (Apache-2.0, pip install catt-tashkeel).

Piper's own diacritizer makes many mistakes (it reads عُمان as عَمّان), so the text is given to Piper already marked:
- each sentence goes to CATT on its own, and the punctuation is put back;
- marks written by hand in lexicon.py are kept;
- STEMS and stems.txt correct words CATT gets wrong, keeping the case ending it chose;
- the last word of a sentence loses its short ending, the way people read aloud.
"""
import json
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
# more of them, one word per line, from the summary videos of grades 1-5
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stems.txt'), encoding='utf8') as _f:
    for _w in _f.read().split():
        STEMS.setdefault(re.sub('[%s]' % M, '', _w), _w)
ORDERS = {bare_: w for w in 'أَكْمِلْ رَتِّبْ مَثِّلْ اِسْتَخْدِمْ اِخْتَرْ صَنِّفْ قَارِنْ حَدِّدْ صَمِّمْ كَرِّرْ اِسْتَخْرِجْ جَرِّبْ اُحْسُبْ اِخْتَبِرْ عَلِّلْ فَسِّرْ اِحْذِفْ رَاجِعْ بَرْمِجْ أَعْرِبْ لَخِّصْ'.split() for bare_ in [re.sub('[%s]' % M, '', w)]}
# after these a sentence such as استخدم الناس tells what happened, it is not an order
SUBJECT = re.compile('(الناس|الإنسان|العمانيون|العرب|القدماء|الأجداد|المسلمون|المزارعون|العلماء|الكاتب|الشاعر|الطلاب|الطالب|المعلم|سالم|أحمد|علي|خالد|فلج|المهندس|المهندسون|الطبيب|المريض|الباحث|الباحثون|العالم|الإمام|النبي|الرسول|المفسرون|اللبان|الملاحون|المؤمنين|ال[%s]+ون)(?![%s])' % (AR, AR))
PREFIX = ('وال', 'فال', 'بال', 'كال', 'ولل', 'ال', 'لل', 'و', 'ف', 'ب', 'ل', 'ك')
SHORT = 'ًٌٍَُِْ'
_model = _old = _known = None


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


PASSIVE = set('كتب نطق قرأ حذف رفع نصب جمع ضرب فتح سمع كسر زرع صنع حفظ ذكر عرف قبل لبس شرب أكل حسب قسم طرح ترك غسل نقل قرأ طلب فصل عبد جزم'.split())


def _verb(author, w):
    """تُكتب، يُخرج: the writer marked only the first letter, so the middle vowel must follow it (passive َ, else ِ)."""
    a, p = _split(author), _split(w)
    k = 1 if a[0][0] in 'وف' and len(a) == 5 else 0
    if len(a) - k == 4 and a[k][0] in 'تينأ' and 'ُ' in a[k][1] and p[k][1] == 'َ' and not any(m for _, m in a[k + 1:]) and p[k + 1][1] == 'ْ':
        root = ''.join(c for c, _ in a[k + 1:])
        p[k] = (p[k][0], 'ُ')
        p[k + 2] = (p[k + 2][0], 'َ' if root in PASSIVE else 'ِ')
        return ''.join(x + m for x, m in p)
    return w


def _merge(author, w):
    """Marks typed by the writer of the lesson (خفّضا، يُجرى) win over the model's."""
    w = _verb(author, w)
    out = []
    for (a, m), (_, n) in zip(_split(author), _split(w)):
        if a == 'ه' and author == 'يُظهر':
            n = 'ِ'
        elif any(c in SHORT for c in m):
            n = m if 'ّ' in m or 'ّ' not in n else 'ّ' + m
        elif 'ّ' in m and 'ّ' not in n:
            n = 'ّ' + (n if n and n != 'ْ' else 'َ')
        out.append(a + n)
    return _doubled(author, w, ''.join(out))


def _doubled(author, model, w):
    """The writer doubled the middle letter of a verb (يكوّن، تعرّف، سجّل) and the model read another verb (يَكُون، تُعْرَف): fix the vowels around it."""
    A, N, L = _split(author), _split(model), _split(w)
    if any(c in SHORT for a, m in A for c in m) or len(A) != len(N):
        return w
    for i in range(1, len(A)):
        if 'ّ' not in A[i][1] or 'ّ' in N[i][1] or i + 1 >= len(A):
            continue
        prev, now = L[i - 1][1], L[i][1]
        pre = i >= 2 and L[i - 2][0] in 'تينأ'
        if not pre and not (i == 1 or L[i - 2][0] in 'وف') or L[i - 1][0] in 'اوي' and prev in ('', 'ْ') or i == 1 and L[0][0] == 'ا':
            continue
        long_ = L[i][0] in 'وي' and N[i][1] in ('', 'ْ')
        if pre and ('ْ' in prev or long_):
            fifth = i >= 3 and L[i - 2][0] == 'ت' and L[i - 3][0] in 'ينتأ'   # يتلوّن
            v = 'َ' if fifth else 'ِ' if long_ or L[i - 2][0] != 'ت' and ('ُ' in now or 'َ' in L[i - 2][1]) else next((c for c in now if c in 'َُِ'), 'َ')
            if fifth:
                L[i - 2] = ('ت', 'َ')
            L[i - 1] = (L[i - 1][0], 'َ')
            L[i] = (L[i][0], 'ّ' + v)
            if v == 'ِ':
                L[i - 2] = (L[i - 2][0], 'ُ')
        elif not pre and 'ِ' in prev and 'ِ' in now:
            L[i - 1] = (L[i - 1][0], 'َ')
            if 'ّ' in L[-1][1]:   # سِجِلّ
                L[-1] = (L[-1][0], L[-1][1].replace('ّ', ''))
    return ''.join(a + m for a, m in L)


def _shadda(w):
    """CATT sometimes writes a shadda without its vowel (الدّمِ); the voice needs the vowel."""
    p = _split(w)
    for i in range(len(p) - 1):
        if p[i][1] == 'ّ':
            nxt = p[i + 1]
            p[i] = (p[i][0], 'ّ' + ('ُ' if nxt == ('و', '') else 'ِ' if nxt == ('ي', '') else 'َ'))
    return ''.join(a + m for a, m in p)


def _by_hand(w):
    return len(re.findall('[ًٌٍَُِْ]', w)) * 2 >= len(bare(w))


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


def _catt(t):
    """CATT's answer for a sentence without marks. TTS_MARKS names a json file of answers worked out before."""
    global _model, _known
    if _known is None:
        p = os.environ.get('TTS_MARKS')
        _known = json.load(open(p, encoding='utf8')) if p and os.path.exists(p) else {}
    if t not in _known:
        if _model is None:
            from catt_tashkeel import CATTEncoderDecoder
            _model = CATTEncoderDecoder()
        _known[t] = _model.do_tashkeel(t, verbose=False)
    return _known[t]


LETTERS = re.compile('المد|حرف|حروف|الواو|الهمزة|تنوين|اللام|التاء|الياء|القمرية|الفتحة|المقصورة|الثلاثي')
WRITING = re.compile('جملة|كلم|كتاب|نكتب|نرتب|النص|اسمية|فعلية|قراءة|فقرة')
CORN = re.compile('محصول|محاصيل|زراع|قمح|حبوب|أرز|بذور')
LATIN_NEXT = {'', 'يساوي', 'زائد', 'ناقص', 'على', 'في', 'أس', 'تربيع', 'تكعيب', 'أكبر', 'أصغر', 'واحد', 'اثنين', 'ثلاثة'}
FORMULA = re.compile('[%s] - [%s]|يساوي|زائد|ناقص|سالب|تربيع|تكعيب|(?<![%s])أس(?![%s])' % (AR, AR, AR, AR))
LETTER_WORDS = {re.sub('[%s]' % M, '', x): x for x in 'بَاءْ تَاءْ ثَاءْ جِيمْ حَاءْ خَاءْ دَالْ ذَالْ رَاءْ زَايْ سِينْ شِينْ صَادْ ضَادْ طَاءْ ظَاءْ عَيْنْ غَيْنْ فَاءْ قَافْ كَافْ لَامْ مِيمْ نُونْ هَاءْ وَاوْ يَاءْ'.split()}
LETTER_SOUNDS = {re.sub('[%s]' % M, '', w): w for w in 'سِي بِي دِي جِي تِي بِي إِيهْ إِي آيْ إِفْ إِلْ إِمْ إِنْ إِسْ إِتْشْ كِيهْ كِيُو يُو وَايْ زِدْ آرْ'.split()}
CRAFTS = re.compile('يدوي|حرفة|تقليدي|صناعة|حرفي')


class _Sure(str):
    """A word taken from phrases.txt: nothing changes it afterwards."""


def _phrases():
    """Reads phrases.txt: {bare word: [(left words, right words, marked word)]}, the longest context first."""
    d = {}
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'phrases.txt')
    for line in open(f, encoding='utf-8'):
        m = re.match(r'([^\[#]*)\[([^\]]+)\]([^\[]*)$', line.strip())
        if m:
            left, word, right = m[1].split(), m[2], m[3].split()
            d.setdefault(bare(word), []).append(([set(x.split('/')) for x in left], [set(x.split('/')) for x in right], word))
    for v in d.values():
        v.sort(key=lambda x: (x[0][:1] != [{'^'}], -len(x[0]) - len(x[1])))
    return d


PHRASES = _phrases()
MADD = {'يمد': 'يُمَدّ', 'ويمد': 'وَيُمَدّ', 'تمد': 'تُمَدّ', 'وتمد': 'وَتُمَدّ', 'فتمد': 'فَتُمَدّ', 'فيمد': 'فَيُمَدّ'}


def _phrase(res, s):
    b = ['^'] + [bare(x) for x in res] + ['$']
    madd = re.search('حركة|حركات|حركتين|حرف|المد ', bare(s))
    out = []
    for i, r in enumerate(res, 1):
        end = r[len(r.rstrip(SHORT)):]
        for left, right, word in PHRASES.get(b[i], ()):
            # the first word of a piece: its left words may stand in the piece before (السؤال الأول: ...)
            if i + len(right) < len(b) and all(b[i + 1 + k] in x for k, x in enumerate(right)) \
                    and (i == 1 and right or i >= len(left) and all(b[i - len(left) + k] in x for k, x in enumerate(left))):
                r = _Sure(word if word[-1] in SHORT or bare(word)[-1] in 'اى' else word + end)
                break
        else:
            if madd and b[i] in MADD:
                r = _Sure(MADD[b[i]] + 'ُ')
        out.append(r)
    return out


def _context(res, s):
    """Words whose reading depends on the sentence: الألف (letter or thousand), الجمل (camel or sentences)..."""
    b = [bare(x) for x in res]
    t = bare(s)
    out = []
    for i, (x, r) in enumerate(zip(b, res)):
        nxt = b[i + 1] if i + 1 < len(b) else ''
        end = ''.join(c for c in r[len(r.rstrip(SHORT + 'ّ')):] if c in SHORT)
        core = re.sub('^(?:[وفبك]?ال|لل)', '', x)
        core = re.sub('^[وفبل](?=(?:علم|سلطة|ثمن|سنة)$)', '', core)
        cut = len(re.findall('[%s]' % AR, x)) - len(core)
        head = ''.join(a + m for a, m in _split(r)[:cut])
        new = None
        if core == 'ألف' and LETTERS.search(t) and not re.search('ريال|بيسة|مئة|عشرات|يساوي', t):
            new = 'أَلِف'
        elif core == 'جمل' and WRITING.search(t):
            new = 'جُمَل'
        elif core == 'حرف' and not CRAFTS.search(t):
            new = 'حَرْف'
        elif core == 'قدر' and cut:
            new = 'قَدْر' if 'ليلة' in t or 'سورة' in t else 'قِدْر' if 'معدن' in t or 'طعام' in t else None
        if new:
            r = head + new + end
        elif x == 'خلق' and nxt in ('الله', 'السماء', 'كل', 'السماوات', 'الإنسان'):
            r = 'خَلَقَ'
        elif x == 'نعم' and nxt != 'الله' and (len(b) == 1 or 'نعم،' in t or t.startswith('نعم')):
            r = 'نَعَمْ'
        elif x == 'ولد' and nxt in ('النبي', 'في', 'الرسول', 'صلى', 'محمد', 'سيدنا'):
            r = 'وُلِدَ'
        elif x in LETTER_WORDS and FORMULA.search(t):
            r = LETTER_WORDS[x]
        elif re.match('(وَ|فَ)?(بِ|لِ|ال)?حِلّ', r):
            r = r.replace('حِلّ', 'حَلّ', 1)
        elif 'سْبُوعَانُ' in r:
            r = r[:-1] + 'ِ'
        elif x == 'نحل' and nxt and re.search('مسأل|واجب|مضاعفة|معادل|مشكل', t):
            r = 'نَحُلُّ'
        elif core == 'سنة' and re.search('فصول|تقويم|شهر|شهور|أشهر|يوم|ميلاد|أرض|عمر', t) and not re.search('نبوي|قرآن|رسول', t):
            r = head + ('سَّنَة' if cut and x[cut - 1] == 'ل' and cut > 1 else 'سَنَة') + end
        elif core == 'علم' and (re.search('نقر|نقف له|ألوان|سارية|يرفرف|رفع|نرفع', t) or nxt.startswith(('العماني', 'عمان', 'الوطن', 'بلاد', 'الأخضر'))) \
                and not re.search('علماء|طلب|نور|الجهل|البحث', t):  # the flag, not science
            r = head + (x[cut] + 'َ' if not (cut and x[cut - 1] == 'ل' and cut > 1) else 'عَ') + 'لَم' + end
        elif core == 'سلطة' and re.search('خضر|خضار|فواكه|ليمون|دجاج|أرز|مخلوط|مخاليط|مركب|طبق|وجبة|زيت|طعام|ملح', t):
            r = head + ('سَّ' if cut and x[cut - 1] == 'ل' and cut > 1 else 'سَ') + 'لَطَة' + end
        elif core == 'ثمن' and re.search('خمس|سدس|سبع|ربع|ثلث|كسور|أثمان|البسط', t) and not re.search('سعر|ريال|بيسة|شراء|اشتر|سلعة|كيلو', t):
            r = head + ('ثُّ' if cut and x[cut - 1] == 'ل' and cut > 1 else 'ثُ') + 'مُن' + end
        elif core == 'ثمن' and re.search('سعر|ريال|بيسة|شراء|اشتر|سلعة|كيلو', t):
            r = head + ('ثَّ' if cut and x[cut - 1] == 'ل' and cut > 1 else 'ثَ') + 'مَن' + end
        elif x in ('نسبح', 'أسبح') and re.search('مسبح|بحر|شاطئ|ماء', t):
            r = x[0] + 'َسْبَح'
        elif x in ('للبنات', 'وللبنات') and re.search('برنامج|البرمجة|سكراتش|اللبن', t):
            r = ('وَ' if x[0] == 'و' else '') + 'لِلَّبِنَات'
        elif x in ('المناسبة', 'المقابلة') and i and re.match('ال|ول?ل?ال|بال|لل', b[i - 1]) and b[i - 1] not in ('الأعياد',):
            r = r.replace('نَاسَبَ', 'نَاسِبَ').replace('قَابَلَ', 'قَابِلَ')  # an adjective: الكلمة المناسبة
        elif x == 'الصديق':
            r = ('الصِّدِّيق' if i and b[i - 1] == 'بكر' else 'الصَّدِيق') + end
        elif x == 'جزر' and nxt == 'الديمانيات':
            r = 'جُزُرِ'
        elif x == 'أو' and nxt in ('قصيرة', 'طويلة'):
            r = 'أُو'  # the sound of the vowel, not the word "or"
        elif x == 'أشر' and nxt == 'إلى':
            r = 'أَشِرْ'
        elif x == 'شرب' and re.search('مل|لتر|كأس|كم ', t) and nxt and not i == 0:
            r = 'شَرِبَ'
        elif x == 'فاصلة' and i and nxt:
            r = 'فَاصِلَة'
        elif x == 'إن' and nxt in LATIN_NEXT:
            r = 'إِنْ'  # the Latin letter n in a formula
        elif core == 'خطاب' and cut:
            r = head + ('خَطَّاب' if b[i - 1:i] == ['بن'] or 'عمر' in b else 'خِطَاب') + end
        elif core == 'ذرة':  # corn or atom
            new = 'ذُرَة' if CORN.search(t) else 'ذَرَّة'
            r = head + (new[0] + 'ّ' + new[1:] if cut and x[cut - 1] == 'ل' and cut > 1 else new) + end
        elif core == 'نسب' and cut and re.search('مئوي|نسبة|كسور|تناسب|عشري', t):
            r = head + 'نِّسَب' + end
        elif x == 'أو' and i and b[i - 1] in ('سي', 'إتش', 'إن', 'إس', 'بي', 'إيه', 'آر', 'إم') + (('اثنين',) if i > 1 and b[i - 2] in LETTER_SOUNDS else ()) and nxt in ('اثنين', 'ثلاثة', 'أربعة', 'ستة', 'زائد', 'خمسة', 'سالب', 'إتش', 'يساوي'):
            r = 'أُو'  # the letter O of a formula: CO2, SO3
        elif x in LETTER_SOUNDS and (r[-1] in 'ًٌٍّ' or r[-2:-1] == 'ّ') and x != 'أي':
            r = LETTER_SOUNDS[x]
        elif x == 'أحد' and nxt == 'عشر':
            r = 'أَحَدَ'
        elif x == 'عشر' and i and b[i - 1] in ('أحد', 'اثنا', 'اثني', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'):
            r = 'عَشَرَ'
        elif x == 'أحد' and re.search('غزوة|جبل|معركة', t):
            r = 'أُحُد' + end
        elif x == 'وأخبر':
            r = 'وَأَخْبَرَ' if nxt == 'أن' else 'وَأُخْبِرُ'
        elif x in ('إن', 'أن') and nxt.startswith('ال'):
            r = x[0] + ('ِ' if x[0] == 'إ' else 'َ') + 'نَّ'
        out.append(r)
    return out


def _tidy(r):
    """CATT's odd spellings: لاَ، الأَ، اُلْ، بِاَ"""
    r = re.sub('ا([َُِ])(?=ل)', 'ا', r) if re.match('[وفب]?[َِ]?ا', r) else r
    r = re.sub('(?<=.)ا[ًٌٍُِْ]+(?!$)|(?<=.)ا[ٌٍُِْ]+$', 'ا', r) if not r.startswith('ا') else r
    r = re.sub('تَانُ$', 'تَانِ', r)
    r = r.replace('لاَ', 'لَا').replace('اَ', 'ا')
    r = re.sub('^((?:[وفبك][َِ])?)ال(?=[أإ])', '\\1الْ', r)
    return re.sub('^إ(?=[%s])' % AR, 'إِ', r)


def _sentence(s):
    words = WORD.findall(s)
    if not words:
        return s
    res = [_tidy(x) for x in _catt(' '.join(map(bare, words))).split()]
    if [bare(x) for x in res] != [bare(x) for x in words]:
        return _piper(s)  # letters changed: use Piper's own marks for this sentence
    res = _phrase(_context(res, s), s)
    out = []
    for w, r in zip(words, res):
        out.append(w if _by_hand(w) else _shadda(r) if isinstance(r, _Sure) else _shadda(_merge(w, _fix(r))))
    if out[0].endswith('ِ') and not out[0].endswith('تَانِ') and (bare(out[0]).startswith('ال') or out[0].endswith('ةِ')) and not _by_hand(words[0]) \
            and (bare(out[0]) in STEMS or bare(out[0])[0] not in 'بلكو'):
        out[0] = out[0][:-1] + 'ُ'  # the sentence starts with its subject
    if out[0].endswith('ٍ') and out[0][0] not in 'بلك' and not _by_hand(words[0]):
        out[0] = out[0][:-1] + 'ٌ'
    first = bare(words[0]).rstrip(':،')
    if first in ORDERS and (words[0] != 'مثل') and (len(words) > 1 or s.rstrip().endswith(':')) \
            and not (len(words) > 1 and SUBJECT.match(bare(words[1]))):
        out[0] = ORDERS[first] + bare(words[0])[len(first):]
    if bare(words[0]) == 'أي' and '؟' in s and len(out) > 1:
        out[0] = 'أَيُّ'
        if bare(out[1]).startswith('ال'):
            out[1] = re.sub('[ًٌٍَُِْ]+$', '', out[1]) + ('' if bare(out[1])[-1] in 'اىين' else 'ِ')
        elif bare(out[1]) not in ('مما', 'من', 'منها', 'منهما', 'هذه', 'هذا', 'هذين', 'هاتين') and bare(out[1])[-1] not in 'اى':
            out[1] = re.sub('[ًٌٍَُِْ]+$', '', out[1]) + 'ٍ'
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


_UNIT = {'سم': 'سَنْتِيمِتْر', 'مم': 'مِلِّيمِتْر', 'كم': 'كِيلُومِتْر', 'جم': 'جِرَام', 'كجم': 'كِيلُوجِرَام', 'مل': 'مِلِّيلِتْر'}


def agree(t):
    if re.search('(?<![%s])(?:سم|جم|مل|كجم|مم)(?![%s])' % (AR + M, AR + M), t) and 'الله' not in t:  # units, and كم only beside them
        t = re.sub('(?<![%s])(%s)(?![%s])' % (AR + M, '|'.join(_UNIT), AR + M), lambda m: _UNIT[m.group(1)], t)
    t = t.replace('عدّ شامل', 'عَدٌّ شَامِلٌ')
    t = re.sub(r'(?<![%s])(%s) عشر (?=(?:نسمة|سنة|درجة|ساعة|دقيقة|ثانية|مرة|كلمة|صفحة|نقطة|خطوة)(?![%s]))' % (AR, _ONE, AR), lambda m: _FEM[m.group(1)] + ' عشرة ', t)
    t = re.sub(r'(?<![%s])(%s)(?= و(?:عشرين|ثلاثين|أربعين|خمسين|ستين|سبعين|ثمانين|تسعين) (?:نسمة|سنة|درجة|ساعة|دقيقة|ثانية|مرة|كلمة|صفحة|نقطة)(?![%s]))' % (AR, _ONE, AR), lambda m: _FEM[m.group(1)], t)
    t = re.sub(r'(?<![%s])(%s)(?= (?:%s)(?![%s]))' % (AR, _ONE, _PL, AR), lambda m: _FEM[m.group(1)], t)
    t = re.sub(r'ألفًا(?= (?:%s)(?![%s]))' % (_UNITS, AR), 'ألف', t)
    return re.sub(r'مئتين(?= (?:%s)(?![%s]))' % (_UNITS, AR), 'مِئَتَيْ', t)


_NAMES = dict(zip('ابتثجحخدذرزسشصضطظعغفقكلمنهويء', 'أَلِف بَاءْ تَاءْ ثَاءْ جِيمْ حَاءْ خَاءْ دَالْ ذَالْ رَاءْ زَايْ سِينْ شِينْ صَادْ ضَادْ طَاءْ ظَاءْ عَيْنْ غَيْنْ فَاءْ قَافْ كَافْ لَامْ مِيمْ نُونْ هَاءْ وَاوْ يَاءْ هَمْزَة'.split()))
_SIGNS = {'َ': 'الفَتْحَة', 'ُ': 'الضَّمَّة', 'ِ': 'الكَسْرَة', 'ْ': 'السُّكُونْ', 'ّ': 'الشَّدَّة', 'ً': 'تَنْوِينُ الفَتْحْ', 'ٌ': 'تَنْوِينُ الضَّمّ',
          'ٍ': 'تَنْوِينُ الكَسْرْ', 'ة': 'التَّاءُ المَرْبُوطَة'}
_PREP = {'ب': 'بِ', 'ل': 'لِ', 'ك': 'كَ', 'ف': 'فَ', 'و': 'وَ'}


def letters(t):
    """Letters shown alone: بـ، ـبـ -> باء (espeak reads a lone د as "doctor"); a letter with its vowel (بَ) stays."""
    t = re.sub(r'(الجَ?وَ?ابُ?(?: الصَّ?حِ?يحُ? هو)?: *)ـ?([%sة])ّ?(?= *\.?$)' % M, lambda m: m.group(1) + _SIGNS.get(m.group(2), ''), t)
    t = re.sub(r'(?<=[%s%s]) بـ(?=\s*:\s*$)' % (AR, M), ' بِ', t)  # نختم الصلاة بـ:
    t = re.sub('(?<![%s%s])[%s]+' % (AR, M, M), '', t.replace('ـ', ''))
    t = re.sub('(?<![%s%s])الْ(?![%s%s])' % (AR, M, AR, M), 'أَلْ', t)

    if bare(t).strip(' .') == 'ة':
        return 'تَاءْ مَرْبُوطَة.'
    t = re.sub('(راء|سين|باء|لام|ميم|نون|فاء|قاف|دال|تاء|ياء|حاء|عين|كاف|شين|جيم) ة(?=[ .،؟]|$)', r'\1 تَاءْ مَرْبُوطَة', t)

    def one(m):
        if m.group(1) == 'ى' and not re.search('مقصور|ياء', bare(t[:m.start()])):
            return 'أَلِفْ مَقْصُورَة'
        if m.group(1) == 'ة' and '- ' in t[:m.start()][-3:]:
            return 'تَاءْ مَرْبُوطَة'
        if m.group(1) in 'ةى':
            return ''
        if m.group(1) in _PREP and re.match(r'\s+(?!أو |و |زائد |ثم )[^\s،.:؛؟!]', t[m.end():]) or m.group(1) == 'و' and m.end() < len(t):
            return _PREP[m.group(1)]
        return _NAMES.get(m.group(1), m.group(1))
    return re.sub('(?<![%s%s])([%s])ّ?(?![%s%s½¼¾])' % (AR, M, AR, AR, M), one, t)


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
    t = re.sub('ة(?= )', 'هْ', t)  # numbers read without an ending: خمسهْ وعشرين
    t = re.sub('الِا(?=[%s])' % AR, 'الِ', t)              # الاقتصاد
    t = re.sub('لِلِا(?=[%s])' % AR, 'لِلِ', t)
    t = re.sub('(?<![%s%s])((?:[وف]َ)?)بِال(?:ْ)?(?=[%s]ّ)' % (AR, M, SUN), '\\1بِ', t)
    t = re.sub('(?<![%s%s])((?:[وف]َ)?)بِالْ?' % (AR, M), '\\1بِلْ', t).replace('بِلِْ', 'بِلِ').replace('بِلْ' + 'ِ', 'بِلِ')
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
    text = letters(agree(text))
    return say(''.join(_sentence(p) for p in re.split('(?<=[.؟!:])', text)))
