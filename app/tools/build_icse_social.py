"""Build ICSE Class 10 History & Civics, Geography and Malayalam chapter sets, summaries and model papers.

Usage:
  py tools/build_icse_social.py history
  py tools/build_icse_social.py geography
  py tools/build_icse_social.py malayalam

A chapter source (data/<subject>/src/lesson-<n>.json) has:
  lesson, title, module, summary (list; "## " starts a heading),
  mcq - [question, [options], answer letter, years?, {"work": ...}]     1 mark
  vsa - [question, answer, years?]                                      2 marks
  sa  - [question, answer, years?]                                      3 marks
  la  - [question, answer, years?]                                      4 marks
`years` lists the CISCE papers the question was asked in. The model papers are built by tools/social_papers.py.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_sci  # noqa: E402
import social_papers  # noqa: E402

NAMES = {'history': 'History and Civics', 'geography': 'Geography', 'malayalam': 'Malayalam'}
subject = sys.argv[1] if len(sys.argv) > 1 else ''
if subject not in NAMES:
    raise SystemExit('Usage: build_icse_social.py history|geography|malayalam')

build_sci.SUBJECT = subject
build_sci.NAME = NAMES[subject]
build_sci.LEVEL = 'secondary'
build_sci.DATA = build_sci.APP_DIR / 'data' / subject
build_sci.META_CHAPTER = f'Chapter practice set · ICSE Class 10 {NAMES[subject]}'
build_sci.SECTIONS = [
    ('mcq', 'Choose the correct answer (1 mark each).', 1, None, 16),
    ('vsa', 'Short answers (2 marks each).', 2, None, 7),
    ('sa', 'Short answer questions (3 marks each).', 3, None, 6),
    ('la', 'Long answer questions (4 marks each).', 4, None, 3),
]
build_sci.MIN_LESSONS_FOR_PAPERS = 5
build_sci.FULL_PAPERS = 3
build_sci.build_full_papers = lambda sources: social_papers.build(subject, sources)
build_sci.INSTRUCTIONS_CHAPTER = [
    'Answers are written the way the CISCE marking scheme expects: points for each mark.',
    'A tag such as "ICSE 2025" means the question was asked in that year\'s CISCE paper (2023 to 2026 papers have been read).',
]

if __name__ == '__main__':
    sys.argv = [sys.argv[0]]
    build_sci.main()
