"""Build ICSE Class 10 Mathematics chapter practice sets and summaries.

Usage:
  py tools/build_icse_math.py

A chapter source (data/maths/src/lesson-<n>.json) has the Science source fields (see build_sci.py):
  lesson, title, summary (list of paragraphs; "## " starts a heading),
  mcq - [question, [options], answer letter, years?, {"work": "step\nstep"}]
  sa  - [question, "worked answer, one step per line (\n)", years?, extra?]   3 marks
  la  - [question, "worked answer", years?, extra?]                          4 marks
`years` lists the CISCE papers the question was asked in, e.g. ["ICSE 2019"]. A year is added
only after the question has been read in that year's paper (see papers/).
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_sci  # noqa: E402

build_sci.SUBJECT = 'maths'
build_sci.NAME = 'Mathematics'
build_sci.LEVEL = 'secondary'
build_sci.DATA = build_sci.APP_DIR / 'data' / 'maths'
build_sci.META_CHAPTER = 'Chapter practice set · ICSE Class 10 Mathematics'
build_sci.SECTIONS = [
    ('mcq', 'Choose the correct answer (Section A, 1 mark each).', 1, None, 10),
    ('sa', 'Short answer questions (3 marks each).', 3, None, 5),
    ('la', 'Long answer questions (4 to 6 marks each).', 4, None, 5),
]
import maths_papers  # noqa: E402
build_sci.MIN_LESSONS_FOR_PAPERS = 10
build_sci.FULL_PAPERS = maths_papers.PAPERS
build_sci.build_full_papers = maths_papers.build_full_papers
build_sci.INSTRUCTIONS_CHAPTER = [
    'Every answer shows the working, as the CISCE marking scheme expects.',
    'A tag such as "ICSE 2019" means the question (or one very close to it) was asked in that year\'s paper.',
]

if __name__ == '__main__':
    build_sci.main()
