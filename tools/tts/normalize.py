"""Turns a caption into text an Arabic voice can read aloud.

Numbers become Arabic words, math signs become words, and chemical formulas
(CH4, C2H6, CnH2n+2) are spelled the way teachers read them in class.
"""
import re

ONES = ['صفر', 'واحد', 'اثنين', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة']
TEENS = ['عشرة', 'أحد عشر', 'اثني عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر',
         'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر']
# The -ين forms are used throughout: it is how numbers are read aloud in class,
# and it is the correct form after a preposition or as an object.
TENS = ['', '', 'عشرين', 'ثلاثين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'ثمانين', 'تسعين']
HUNDREDS = ['', 'مئة', 'مئتين', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة']


def _below_1000(n):
    parts = []
    h, r = divmod(n, 100)
    if h:
        parts.append(HUNDREDS[h])
    if r:
        if r < 10:
            parts.append(ONES[r])
        elif r < 20:
            parts.append(TEENS[r - 10])
        else:
            t, o = divmod(r, 10)
            parts.append((ONES[o] + ' و' if o else '') + TENS[t])
    return ' و'.join(parts)


def int_words(n):
    if n == 0:
        return ONES[0]
    if n >= 10 ** 9:
        return ' '.join(ONES[int(d)] for d in str(n))
    parts = []
    m, rest = divmod(n, 10 ** 6)
    if m:
        parts.append('مليون' if m == 1 else 'مليونين' if m == 2 else
                     _below_1000(m) + (' ملايين' if m <= 10 else ' مليون'))
    k, r = divmod(rest, 1000)
    if k:
        if k == 1:
            parts.append('ألف')
        elif k == 2:
            parts.append('ألفين')
        elif k <= 10:
            parts.append(_below_1000(k) + ' آلاف')
        elif k % 100 == 0 or k > 100:
            parts.append(_below_1000(k) + ' ألف')
        else:
            parts.append(_below_1000(k) + ' ألفًا')
    if r:
        parts.append(_below_1000(r))
    return ' و'.join(parts)


def num_words(s):
    s = s.replace('٫', '.').replace(',', '')
    if '.' in s:
        a, b = s.split('.', 1)
        frac = int_words(int(b)) if len(b) <= 3 and not b.startswith('0') else ' '.join(ONES[int(d)] for d in b)
        return int_words(int(a or 0)) + ' فاصلة ' + frac
    return int_words(int(s))


LETTERS = {  # Latin letters as read in Omani science classes
    'A': 'إيه', 'B': 'بي', 'C': 'سي', 'D': 'دي', 'E': 'إي', 'F': 'إف', 'G': 'جي', 'H': 'إتش',
    'I': 'آي', 'J': 'جيه', 'K': 'كيه', 'L': 'إل', 'M': 'إم', 'N': 'إن', 'O': 'أو', 'P': 'بي',
    'Q': 'كيو', 'R': 'آر', 'S': 'إس', 'T': 'تي', 'U': 'يو', 'V': 'في', 'W': 'دبليو', 'X': 'إكس',
    'Y': 'واي', 'Z': 'زد',
}
# A single Arabic letter used as a math variable (أ، ب، جـ) is read by its name.
VAR_NAMES = {'أ': 'أَلِف', 'ا': 'أَلِف', 'ب': 'باء', 'ت': 'تاء', 'ث': 'ثاء', 'ج': 'جيم', 'جـ': 'جيم',
             'ح': 'حاء', 'خ': 'خاء', 'د': 'دال', 'ذ': 'ذال', 'ر': 'راء', 'ز': 'زاي', 'س': 'سين',
             'ش': 'شين', 'ص': 'صاد', 'ض': 'ضاد', 'ط': 'طاء', 'ظ': 'ظاء', 'ع': 'عين', 'غ': 'غين',
             'ف': 'فاء', 'ق': 'قاف', 'ك': 'كاف', 'ل': 'لام', 'م': 'ميم', 'ن': 'نون', 'ه': 'هاء',
             'هـ': 'هاء', 'و': 'واو', 'ي': 'ياء', 'ء': 'همزة'}

AR_DIGITS = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')
SIGNS = [
    ('ﷺ', ' صلى الله عليه وسلم '),
    ('√', ' الجذر التربيعي لِـ '), ('∛', ' الجذر التكعيبي لِـ '),
    ('×', ' في '), ('÷', ' على '), ('=', ' يساوي '), ('≠', ' لا يساوي '),
    ('≤', ' أصغر من أو يساوي '), ('≥', ' أكبر من أو يساوي '),
    ('<', ' أصغر من '), ('>', ' أكبر من '), ('%', ' بالمئة '), ('٪', ' بالمئة '), ('°', ' درجة '),
    ('←', ' '), ('→', ' يعطي '), ('…', '، '), ('✎', ' '),
    ('«', ''), ('»', ''), ('"', ''), ('(', '، '), (')', '، '), ('﴿', ''), ('﴾', ''),
]


def _formula(m):
    out = []
    for tok in re.findall(r'[A-Z][a-z]?|[a-z]|\d+|[+\-]', m.group(0)):
        if tok.isdigit():
            out.append(int_words(int(tok)))
        elif tok == '+':
            out.append('زائد')
        elif tok == '-':
            out.append('ناقص')
        elif len(tok) == 2:  # element like Cl, Na
            out.append(LETTERS[tok[0]] + ' ' + LETTERS[tok[1].upper()])
        else:
            out.append(LETTERS[tok.upper()])
    return ' ' + ' '.join(out) + ' '



SUP = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')
SUB = str.maketrans('₀₁₂₃₄₅₆₇₈₉₊₋', '0123456789+-')
UNITS = [  # unit after a number (Arabic and Latin abbreviations)
    (r'م/ث²', 'متر لكل ثانية تربيع'), (r'م/ث', 'متر لكل ثانية'), (r'كم/س', 'كيلومتر في الساعة'),
    (r'كم/ساعة', 'كيلومتر في الساعة'), (r'ث', 'ثانية'), (r'جم', 'غرام'), (r'غ', 'غرام'),
    (r'ms', 'ملي ثانية'), (r'm', 'متر'), (r's', 'ثانية'), (r'N', 'نيوتن'), (r'J', 'جول'), (r'kJ', 'كيلوجول'), (r'W', 'واط'),
    (r'V', 'فولت'), (r'Pa', 'باسكال'), (r'kPa', 'كيلوباسكال'), (r'g', 'غرام'),
    (r'كم²', 'كيلومتر مربع'), (r'سم²', 'سنتيمتر مربع'), (r'م²', 'متر مربع'),
    (r'سم³', 'سنتيمتر مكعب'), (r'م³', 'متر مكعب'),
    (r'km²', 'كيلومتر مربع'), (r'cm²', 'سنتيمتر مربع'), (r'm²', 'متر مربع'),
    (r'cm³', 'سنتيمتر مكعب'), (r'm³', 'متر مكعب'),
    (r'كم', 'كيلومتر'), (r'سم', 'سنتيمتر'), (r'مم', 'مليمتر'), (r'كجم', 'كيلوغرام'), (r'كغ', 'كيلوغرام'),
    (r'مل', 'مليلتر'), (r'km', 'كيلومتر'), (r'cm', 'سنتيمتر'), (r'mm', 'مليمتر'), (r'kg', 'كيلوغرام'),
    (r'mL', 'مليلتر'), (r'ml', 'مليلتر'), (r'kWh', 'كيلوواط ساعة'), (r'kW', 'كيلوواط'), (r'kHz', 'كيلوهيرتز'),
    (r'MHz', 'ميغاهيرتز'), (r'GHz', 'غيغاهيرتز'), (r'Hz', 'هيرتز'), (r'GB', 'غيغابايت'), (r'MB', 'ميغابايت'),
    (r'KB', 'كيلوبايت'), (r'TB', 'تيرابايت'), (r'km/h', 'كيلومتر في الساعة'), (r'm/s²', 'متر لكل ثانية تربيع'),
    (r'm/s', 'متر لكل ثانية'), (r'atm', 'ضغط جوي'),
]
_UNIT_RE = re.compile(r'(?<=\d)(\s*)(' + '|'.join(re.escape(u) for u, _ in sorted(UNITS, key=lambda x: -len(x[0]))) +
                      r')(?![A-Za-z\u0621-\u064a\u064b-\u0652²³])')
_UNIT = dict(UNITS)
GREEK = {'π': ' باي ', 'θ': ' ثيتا ', 'α': ' ألفا ', 'β': ' بيتا ', 'Δ': ' دلتا ', 'λ': ' لامدا ',
         'μ': ' ميكرو ', 'Ω': ' أوم ', '∞': ' ما لا نهاية ', '±': ' زائد أو ناقص ', '≈': ' يساوي تقريبًا ',
         '@': ' آت ', '⇌': ' تفاعل منعكس ', '∴': ' إذن '}
FUNCS = {'sin': 'جا', 'cos': 'جتا', 'tan': 'ظا', 'log': 'لوغاريتم', 'ln': 'لوغاريتم طبيعي'}


def _sup(m):
    s = m.group(0)
    if s == '²':
        return ' تربيع '
    if s == '³':
        return ' تكعيب '
    sign = ''
    if s[-1] in '⁺⁻':
        sign = ' موجب' if s[-1] == '⁺' else ' سالب'
        digits = s[:-1].translate(SUP)
        return ' ' + (digits + sign if digits else sign.strip()) + ' '
    if s[0] == '⁻':
        return ' أس سالب ' + s[1:].translate(SUP) + ' '
    return ' أس ' + s.translate(SUP) + ' '


FRAC_ONE = {2: 'نِصْف', 3: 'ثُلُث', 4: 'رُبْع', 5: 'خُمْس', 6: 'سُدْس', 7: 'سُبْع', 8: 'ثُمْن', 9: 'تُسْع', 10: 'عُشْر'}
FRAC_TWO = {2: 'نِصْفَيْن', 3: 'ثُلُثَيْن', 4: 'رُبْعَيْن', 5: 'خُمْسَيْن', 6: 'سُدْسَيْن', 7: 'سُبْعَيْن', 8: 'ثُمْنَيْن',
            9: 'تُسْعَيْن', 10: 'عُشْرَيْن'}
FRAC_PL = {2: 'أَنْصاف', 3: 'أَثْلاث', 4: 'أَرْباع', 5: 'أَخْماس', 6: 'أَسْداس', 7: 'أَسْباع', 8: 'أَثْمان', 9: 'أَتْساع',
           10: 'أَعْشار'}


def frac_words(a, b):
    """3/4 -> ثلاثة أرباع, 1/2 -> نصف; bigger ones as "18 على 24"."""
    if 2 <= b <= 10:
        if a == 1:
            return FRAC_ONE[b]
        if a == 2:
            return FRAC_TWO[b]
        if 3 <= a <= 10:
            return int_words(a) + ' ' + FRAC_PL[b]
    return int_words(a) + ' على ' + int_words(b)


def fractions(t):
    t = re.sub(r'(?<=\d)\s*[−-]\s*(?=\d)', ' ناقص ', t)  # before the digits become words
    t = re.sub(r'(?<![\d/.])\d+(?:/\d+){2,}(?![\d/])', lambda m: '، '.join(m.group(0).split('/')), t)  # date 15/3/2026
    t = re.sub(r'(الانسحاب\s*\(\s*[−-]?\d+)\s*/\s*([−-]?\d+)', r'\1، \2', t)  # translation vector (1 / 2)
    t = re.sub(r'(?<![\d/])(?<!\d[.٫])(\d+)\s+(?=\d+/\d+(?![\d/]|[.٫]\d))', r'\1 و ', t)  # mixed number 2 1/2
    t = re.sub(r'(?<![\d/])(?<!\d[.٫])(\d+)/(\d+)(?![\d/]|[.٫]\d)', lambda m: ' ' + frac_words(int(m.group(1)), int(m.group(2))) + ' ', t)
    one = r'(?<![\u0621-\u064a\u064b-\u0652])[\u0621-\u064a](?![\u0621-\u064a\u064b-\u0652])'
    t = re.sub(r'(?<=[\d)π])\s*/\s*(?=[\d(]|' + one + r'|\s*فراغ)', ' على ', t)
    t = re.sub(r'(?<=فراغ)\s*/\s*(?=\d)', ' على ', t)  # 10 / 4, (a+b)/2, 3/س
    t = re.sub(r'(' + one + r')\s*/\s*(?=[\d(])', r'\1 على ', t)  # ر/100
    return t


_LAT = re.compile(r"[A-Za-z'’]")


def _blank_word(t, start, end):
    """'blank' inside English text (read by the English voice), «فراغ» elsewhere."""
    punct = r'[\s"“”«»()\[\]:;,.!?،؛—–-]+'
    before = re.sub(punct + '$', '', t[:start])[-1:]
    after = re.sub('^' + punct, '', t[end:])[:1]
    near_b = re.sub(r'[\s"“”«»‘’]+$', '', t[:start])[-1:]   # directly before, a colon stops it
    near_a = re.sub(r'^[\s"“”«»‘’]+', '', t[end:])[:1]
    ar = lambda c: bool(c and re.match('[\u0621-\u064a]', c))
    if after and _LAT.match(after) and not ar(near_b):
        return ' blank '
    if before and _LAT.match(before) and not ar(near_a):
        return ' blank '
    return ' فراغ '


def blanks(t):
    """Fill-in gaps: ____, _ _ in spelling, ...... or " ... " mid-sentence, □ or ؟ standing for a number."""
    pats = [r'_{2,}', r'(?<=\s)_(?=\s|$)', r'\.{5,}', r'(?<=\s)(?:\.{3,4}|…)(?=\s+[\w\u0621-\u064a])',
            r'□(?=\s*[\d+×÷=/−-])|(?<=[\d+×÷=/−-])\s*□', r'(?<=[+×÷=/−-])\s*؟|؟(?=\s*[=/])']
    rx = re.compile('|'.join('(?:%s)' % p for p in pats))
    out, i = [], 0
    for m in rx.finditer(t):
        out.append(t[i:m.start()])
        out.append(_blank_word(t, m.start(), m.end()))
        i = m.end()
    out.append(t[i:])
    return ''.join(out)


def pre(text):
    """Fixes applied to the whole caption before English is split out."""
    t = blanks(text.translate(AR_DIGITS))
    t = re.sub(r'(?<=\d)[٬,](?=\d{3}(?!\d))', '', t)          # 400,000 -> 400000
    t = re.sub(r'(?<=\d)[٬,](?=\d{3}(?!\d))', '', t)
    t = re.sub(r'((?:ال)?(?:درس|وحدة|فصل))\s+\d+\s*[-–]\s*\d+', r'\1', t)  # الدرس 1-1
    t = re.sub(r'\d+(?:-\d+){2,}', lambda m: ' '.join(m.group(0).split('-')), t)  # rule 20-20-20
    if re.search('سورة|الآيات|الآية', t):  # verses (1-5)
        t = re.sub(r'(?<=\d)\s*-\s*(?=\d)', ' إلى ', t)
    t = re.sub(r'(?<=\d)\s*[–—]\s*(?=\d)', ' إلى ', t)             # range 6–7
    t = re.sub(r'(?<=\d)-(?=\d+(?:[.٫]\d+)?(?:\s*[°%٪]|\s+[\u0621-\u064aA-Za-z]))', ' إلى ', t)
    t = re.sub(r'((?:الأعداد|الأرقام|نحو|حوالي|بين)\s+\d+)-(?=\d)', r'\1 إلى ', t)
    if re.search('[\u0621-\u064a]', t):  # in an English-only caption "sin" may be the English word
        t = re.sub(r'(?<![A-Za-z])(sin|cos|tan|log|ln)(?![A-Za-z]| (?:on|in|out|off)\b)', lambda m: ' ' + FUNCS[m.group(1)] + ' ', t)
    t = re.sub(r'(?<![\u0621-\u064a\u064b-\u0652])(كم|سم|مم|م|km|cm|mm|m)([²³])(?![\u0621-\u064a])',
               lambda m: ' ' + {'كم': 'كيلومتر', 'سم': 'سنتيمتر', 'مم': 'مليمتر', 'م': 'متر', 'km': 'كيلومتر',
                                'cm': 'سنتيمتر', 'mm': 'مليمتر', 'm': 'متر'}[m.group(1)] +
               (' مربع' if m.group(2) == '²' else ' مكعب'), t)  # a bare cm² still names the unit
    t = _UNIT_RE.sub(lambda m: ' ' + _UNIT[m.group(2)], t)  # numbers are read by the Arabic voice, so are units
    t = re.sub(r'°\s*C(?![A-Za-z])', ' درجة سيليزية', t)
    t = re.sub(r'°\s*[مس](?![\u0621-\u064a])', ' درجة مئوية', t)  # °م / °س = Celsius
    t = re.sub(r'°\s*F(?![A-Za-z])', ' درجة فهرنهايت', t)
    t = re.sub(r'(?<=\d)هـ|(?<=\d)\s+هـ', ' للهجرة', t)
    t = re.sub(r'(?<=\d)\s*ق\s*\.?\s*م(?![\u0621-\u064a])', ' قبل الميلاد', t)
    t = re.sub(r'(?<!\d)(\d{3,4})م(?![\u0621-\u064a\u064b-\u0652²³])', r'\1 للميلاد', t)
    t = re.sub(r'((?:عام|سنة|العام)\s+\d{3,4})\s+م(?![\u0621-\u064a\u064b-\u0652²³])', r'\1 للميلاد', t)
    t = re.sub(r'(?<=\d)\s+م(?![\u0621-\u064a\u064b-\u0652²³])', ' متر', t)
    t = fractions(t)
    return t


def normalize(text):
    t = text.translate(AR_DIGITS)
    t = t.translate(SUB)
    t = t.replace('^', ' أس ')
    t = re.sub(r'[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+', _sup, t)
    for a, b in GREEK.items():
        t = re.sub(r'(?<!/)' + re.escape(a) + r'(?!/)', b, t)  # /θ/ in phonics stays a sound, not a letter name
    t = re.sub(r'(?<![\u0621-\u064a])لـ\s*', ' لِـ ', t)
    t = re.sub(r'(?<=\d)\s*[−-]\s*(?=\d)', ' ناقص ', t)
    t = re.sub(r'(?<=\d)\s*\+\s*(?=\d)', ' زائد ', t)
    t = t.replace('−', ' سالب ')
    # chemical formulas / Latin symbol groups: CH4, C2H6, CnH2n+2, CO2
    t = re.sub(r'(?<![A-Za-z])(?:[A-Z][a-z]?\d*|[a-z](?=[A-Z\d]))(?:[A-Za-z]\d*|\d+|\+\d+)*', _formula, t)
    if re.search('[\u0621-\u064a=×÷+−<>≈]', text) and not re.search(r'[a-z]-[a-z]-', text):  # math variables x, y, n (not spelling drills)
        t = re.sub(r"(?<![A-Za-z'’])([a-z])(?![A-Za-z])", lambda m: ' ' + LETTERS[m.group(1).upper()] + ' ', t)
    t = re.sub(r'(^|\s)(و|مثل)\s*\(', r'\1\2 ', t)  # "و (ت، ط)" reads without a pause
    t = re.sub(r'\)\s*(?=\sو\s*\S)', ' ', t)
    for a, b in SIGNS:
        t = t.replace(a, b)
    t = t.replace('+', ' زائد ')
    t = re.sub(r'\d+(?:[.٫]\d+)?', lambda m: ' ' + num_words(m.group(0)) + ' ', t)
    # lone Arabic letters used as variables
    t = re.sub(r'(?<![\u0621-\u064a\u064b-\u0652\u0670])(جـ|هـ|[أابتثجحخدذرزسشصضطظعغفقكلمنهيء])(?![\u0621-\u064a\u064b-\u0652\u0670])',
               lambda m: VAR_NAMES[m.group(1)], t)
    t = re.sub(r'لِـ\s*', 'لِ', t)  # join the preposition to the next word
    t = re.sub(r'\s*،\s*(،\s*)+', '، ', t)
    t = re.sub(r'\s+([.،:!؟])', r'\1', t)
    t = re.sub(r'[،:]\s*([.!؟])', r'\1', t)
    t = re.sub(r'([:.!؟])\s*،', r'\1', t)
    t = re.sub(r'\s+', ' ', t).strip(' ،')
    return t


if __name__ == '__main__':
    import sys
    for line in sys.stdin:
        print(normalize(line.strip()))
