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
    ('<', ' أصغر من '), ('>', ' أكبر من '), ('%', ' بالمئة '), ('°', ' درجة '),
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


def normalize(text):
    t = text.translate(AR_DIGITS)
    t = re.sub(r'(?<![\u0621-\u064a])لـ\s*', ' لِـ ', t)
    t = re.sub(r'(?<=\d)\s*[−-]\s*(?=\d)', ' ناقص ', t)
    t = re.sub(r'(?<=\d)\s*\+\s*(?=\d)', ' زائد ', t)
    t = t.replace('−', ' سالب ')
    # chemical formulas / Latin symbol groups: CH4, C2H6, CnH2n+2, CO2
    t = re.sub(r'(?<![A-Za-z])(?:[A-Z][a-z]?\d*|[a-z](?=[A-Z\d]))(?:[A-Za-z]\d*|\d+|\+\d+)*', _formula, t)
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
