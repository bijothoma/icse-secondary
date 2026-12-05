"""Build ICSE Class 10 science (Physics, Chemistry, Biology) chapter practice sets and summaries.

Usage:
  py tools/build_icse_science.py physics
  py tools/build_icse_science.py chemistry
  py tools/build_icse_science.py biology

A chapter source (data/<subject>/src/lesson-<n>.json) has the same fields as the Mathematics source
(see build_icse_math.py):
  lesson, title, summary (list of paragraphs; "## " starts a heading),
  mcq - [question, [options], answer letter, years?, {"work": "explanation"}]
  sa  - [question, "answer, one point per line (\n)", years?, extra?]   2-3 marks
  la  - [question, "answer", years?, extra?]                            3-5 marks
`years` lists the CISCE papers the question was asked in, e.g. ["ICSE 2019"]. A year is added only
after the question has been read in that year's paper (see papers/).
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_sci  # noqa: E402

NAMES = {'physics': 'Physics', 'chemistry': 'Chemistry', 'biology': 'Biology'}
subject = sys.argv[1] if len(sys.argv) > 1 else ''
if subject not in NAMES:
    raise SystemExit('Usage: build_icse_science.py physics|chemistry|biology')

build_sci.SUBJECT = subject
build_sci.NAME = NAMES[subject]
build_sci.LEVEL = 'secondary'
build_sci.DATA = build_sci.APP_DIR / 'data' / subject
build_sci.META_CHAPTER = f'Chapter practice set · ICSE Class 10 {NAMES[subject]}'
build_sci.SECTIONS = [
    ('mcq', 'Choose the correct answer (Section A, 1 mark each).', 1, None, 10),
    ('sa', 'Short answer questions (2 to 3 marks each).', 2, None, 5),
    ('la', 'Long answer questions (3 to 5 marks each).', 4, None, 5),
]
import icse_papers  # noqa: E402
build_sci.MIN_LESSONS_FOR_PAPERS = 10
build_sci.FULL_PAPERS = icse_papers.PAPERS
build_sci.build_full_papers = icse_papers.build_full_papers
build_sci.INSTRUCTIONS_CHAPTER = [
    'Every answer shows the working or reasoning, as the CISCE marking scheme expects.',
    'A tag such as "ICSE 2019" means the question (or one very close to it) was asked in that year\'s paper.',
]

if __name__ == '__main__':
    sys.argv = [sys.argv[0]]
    build_sci.main()
