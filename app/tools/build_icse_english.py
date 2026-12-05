"""Build ICSE Class 10 English 1 (Language) and English 2 (Literature) chapter practice sets.

Usage:
  py tools/build_icse_english.py english1
  py tools/build_icse_english.py english2

Chapter sources are data/<subject>/src/lesson-<n>.json (same fields as build_icse_science.py).
Written from the current syllabus (Treasure Chest anthology, Julius Caesar Acts III-V); no year tags are
added because no English past paper has been read yet.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_sci  # noqa: E402

NAMES = {'english1': 'English 1 (Language)', 'english2': 'English 2 (Literature)'}
subject = sys.argv[1] if len(sys.argv) > 1 else ''
if subject not in NAMES:
    raise SystemExit('Usage: build_icse_english.py english1|english2')

build_sci.SUBJECT = subject
build_sci.NAME = NAMES[subject]
build_sci.LEVEL = 'secondary'
build_sci.DATA = build_sci.APP_DIR / 'data' / subject
build_sci.META_CHAPTER = f'Chapter practice set · ICSE Class 10 {NAMES[subject]}'
build_sci.SECTIONS = [
    ('mcq', 'Choose the correct answer (1 mark each).', 1, None, 10),
    ('sa', 'Short answer questions (2 to 3 marks each).', 2, None, 5),
    ('la', 'Long answer / composition questions (4 to 8 marks each).', 4, None, 5),
]
def _papers(sources):
    # the three model papers are authored in tools/<subject>_papers.py (run on import)
    import importlib
    importlib.import_module(f'{subject}_papers')


build_sci.MIN_LESSONS_FOR_PAPERS = 10
build_sci.FULL_PAPERS = 3
build_sci.build_full_papers = _papers
build_sci.INSTRUCTIONS_CHAPTER = [
    'Model answers are given as a guide; in writing tasks any well-organised answer in correct English earns marks.',
    'A tag such as "ICSE 2025" means the question was asked in that year\'s CISCE paper. English 2 is tagged only for 2025 and 2026, the years that used the current texts (Treasure Chest, Julius Caesar).',
]

if __name__ == '__main__':
    sys.argv = [sys.argv[0]]
    build_sci.main()
