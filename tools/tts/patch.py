"""Connects a lesson video page to narration.js (recorded voice, device voice as fallback).

Every change is an exact text replacement that must match once; a page that
doesn't match is left untouched and reported. Running it twice changes nothing.

Usage: python3 tools/tts/patch.py page1.html page2.html ...
"""
import sys

TAG = '<script src="narration.js"></script>'
EDITS = [
    # load narration.js just before the page's own player script
    ('\n<script>\n(function(){', '\n' + TAG + '\n<script>\n(function(){'),
    # hand the unlocked AudioContext to narration.js
    ("if(actx.state==='suspended') actx.resume(); }catch(e){} }",
     "if(actx.state==='suspended') actx.resume(); if(window.NARR) NARR.ctx(actx); }catch(e){} }"),
    # recorded clip first, device voice otherwise
    ('function speak(text){',
     'function speak(text,si,ci,off){\n    if(sound&&si!==undefined&&window.NARR&&NARR.play(si,ci,off||0,text)){ try{ window.speechSynthesis.cancel(); }catch(e){} return; }'),
    ('function hush(){ try{ window.speechSynthesis.cancel(); }catch(e){} }',
     'function hush(){ try{ if(window.NARR) NARR.stop(); window.speechSynthesis.cancel(); }catch(e){} }'),
    ('if(api.playing) speak(sc.caps[ci][1]);',
     'if(api.playing) speak(sc.caps[ci][1],i,ci,t-sc.caps[ci][0]);'),
    # the "no Arabic voice on this device" note is not needed when a recording exists
    ('sndNote.hidden=vOK!==false;', 'sndNote.hidden=vOK!==false||!!(window.NARR&&NARR.has);'),
]


def patch(path):
    s = open(path, encoding='utf8').read()
    if TAG in s:
        return 'already'
    for old, new in EDITS:
        if s.count(old) != 1:
            return 'skip: %r found %d times' % (old[:40], s.count(old))
    for old, new in EDITS:
        s = s.replace(old, new)
    open(path, 'w', encoding='utf8').write(s)
    return 'ok'


if __name__ == '__main__':
    bad = 0
    for p in sys.argv[1:]:
        r = patch(p)
        if r not in ('ok', 'already'):
            bad += 1
        print(p, r)
    sys.exit(1 if bad else 0)
