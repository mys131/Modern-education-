#!/usr/bin/env python3
"""Find questions whose correct answer gives itself away by being the longest option.

Students learn quickly that "the longest option is the right one". This script
measures that bias so it can be fixed before content is merged.

Usage (from the repository root):
  python3 -I tools/content-rewrite/lenbias.py FILE.txt [FILE.txt ...]
      Check question source files (the @id / M / T+ / T- format).
      Lists every M or T line whose correct option is clearly longer than
      every wrong option, then prints the share of lines where the correct
      option is the longest at all.

  python3 -I tools/content-rewrite/lenbias.py --data g7 [--list]
      Measure the same thing in the merged data-*.js files for one grade,
      per subject. --list also prints the worst questions.

A line is "flagged" when the correct option is at least 25% longer than the
longest wrong option and at least 6 characters longer. With 4 options a
balanced file has the correct option longest about 25% of the time; with 3
reasons about 33%. Keep each file under 35% (M) and 45% (T) and fix every
flagged line.
"""
import glob, json, sys

RATIO, MIN_DIFF = 1.25, 6
LIMIT = {'M': 35, 'T': 45}


def flagged(correct, wrong):
    longest_wrong = max(len(w) for w in wrong)
    return len(correct) >= RATIO * longest_wrong and len(correct) - longest_wrong >= MIN_DIFF


def parse_line(line):
    """Return (kind, correct, wrong_list) for an M or T line, else None."""
    if line.startswith('M ') and '||' in line:
        opts = [o.strip() for o in line.split('||', 1)[1].split('>>')[0].split('|')]
        return 'M', opts[0], opts[1:]
    if line.startswith(('T+ ', 'T- ')) and '>>' in line:
        opts = [o.strip() for o in line.split('>>', 1)[1].split('|')]
        return 'T', opts[0], opts[1:]
    return None


def check_sources(paths):
    bad_files = 0
    for path in paths:
        count = {'M': [0, 0], 'T': [0, 0]}
        for no, line in enumerate(open(path, encoding='utf-8'), 1):
            p = parse_line(line.rstrip('\n'))
            if not p or len(p[2]) < 1:
                continue
            kind, correct, wrong = p
            count[kind][0] += 1
            count[kind][1] += len(correct) > max(len(w) for w in wrong)
            if flagged(correct, wrong):
                print(f'{path}:{no}: {kind} correct {len(correct)} chars, longest wrong {max(len(w) for w in wrong)}: {line.strip()[:110]}')
        parts = []
        for kind in 'MT':
            total, longest = count[kind]
            if total:
                share = 100 * longest // total
                mark = '' if share <= LIMIT[kind] else ' TOO HIGH'
                bad_files += bool(mark)
                parts.append(f'{kind} {longest}/{total} = {share}%{mark}')
        print(f'{path}: correct option is longest: ' + ', '.join(parts))
    return bad_files


def check_data(grade, show):
    for path in sorted(glob.glob('data-*.js')):
        stat = {'mcq': [0, 0, 0], 'tfr': [0, 0, 0]}
        worst = []
        for line in open(path, encoding='utf-8'):
            if f'"{grade}-' not in line[:60] or '"levels"' not in line:
                continue
            try:
                lesson = json.loads(line[line.index('{'):].rstrip().rstrip(','))
            except ValueError:
                continue
            for q in sum(lesson['levels'].values(), []):
                if q.get('type') == 'mcq':
                    opts, ans = q.get('options'), q.get('answer')
                elif q.get('type') == 'tfr':
                    opts, ans = q.get('reasons'), q.get('reason')
                else:
                    continue
                if not opts or not isinstance(ans, int) or len(opts) < 2:
                    continue
                correct, wrong = opts[ans], opts[:ans] + opts[ans + 1:]
                s = stat[q['type']]
                s[0] += 1
                s[1] += len(correct) > max(len(w) for w in wrong)
                if flagged(correct, wrong):
                    s[2] += 1
                    worst.append((len(correct) - max(len(w) for w in wrong), lesson['id'], q.get('q', '')[:70]))
        if not stat['mcq'][0] and not stat['tfr'][0]:
            continue
        out = []
        for t, (n, longest, flag) in stat.items():
            if n:
                out.append(f'{t} {n}: longest {100 * longest // n}%, flagged {flag}')
        print(f'{path}: ' + '; '.join(out))
        if show:
            for diff, lid, q in sorted(worst, reverse=True)[:15]:
                print(f'   +{diff} {lid}: {q}')


if __name__ == '__main__':
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    if args[0] == '--data':
        check_data(args[1], '--list' in args)
    else:
        sys.exit(1 if check_sources(args) else 0)
