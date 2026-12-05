"""Full ICSE-layout Mathematics model papers (80 marks, 2 hours 30 minutes).

Section A (40 marks, compulsory): Question 1 - ten MCQs (1 mark each); Question 2 - ten short
answers (3 marks each).
Section B (40 marks): seven questions of 10 marks each (a long answer [4] plus two short answers [3] + [3]
on the same chapter); attempt any four.

Balance: every paper touches all 22 chapters at least once; Section B takes one chapter from each of the
seven syllabus units and the remaining chapters are covered by Section A, so the units are weighted
in line with the ICSE syllabus (Algebra largest). The three papers never share a question.
"""
import build_sci
from build_ss import build_question

PAPERS = 3
UNITS = [
    ('Commercial Mathematics', [1, 2, 3]),
    ('Algebra', [4, 5, 6, 7, 8, 9, 10]),
    ('Coordinate Geometry', [11, 12, 13]),
    ('Geometry', [14, 15, 16, 17]),
    ('Mensuration', [18]),
    ('Trigonometry', [19, 20]),
    ('Statistics and Probability', [21, 22]),
]


def build_full_papers(sources):
    by_no = {s['lesson']: s for s in sources}
    chapters = sorted(by_no)
    used = set()

    def free(lesson, key):
        return [(i, it) for i, it in enumerate(by_no[lesson].get(key) or []) if (lesson, key, i) not in used]

    def take(lesson, key, n=1):
        picked = free(lesson, key)[:n]
        for i, _ in picked:
            used.add((lesson, key, i))
        return [it for _, it in picked]

    coverage = []
    for p in range(PAPERS):
        # Section B: one chapter per unit (rotating inside the unit between papers)
        b_chapters = []
        for _, chs in UNITS:
            for k in range(len(chs)):
                c = chs[(p * 2 + k) % len(chs)]
                if len(free(c, 'la')) >= 1 and len(free(c, 'sa')) >= 3 and c not in b_chapters:
                    b_chapters.append(c)
                    break
        b_items = []
        for c in b_chapters:
            la = take(c, 'la')[0]
            sa1, sa2 = take(c, 'sa', 2)
            b_items.append((c, la, sa1, sa2))
        # Section A short answers: chapters not in Section B first, then the rest
        rest = [c for c in chapters if c not in b_chapters]
        rot = rest[(p * 3) % len(rest):] + rest[:(p * 3) % len(rest)]
        a_sa = []
        for c in rot + [c for c in chapters if c in b_chapters]:
            if len(a_sa) == 10:
                break
            f = take(c, 'sa')
            if f:
                a_sa.append((c, f[0]))
        sa_chapters = {c for c, _ in a_sa}
        # MCQs: chapters covered by neither B nor the short answers first, then Algebra-heavy fill
        need = [c for c in chapters if c not in b_chapters and c not in sa_chapters]
        fill = [c for c in chapters if c not in need]
        fill = fill[(p * 5) % len(fill):] + fill[:(p * 5) % len(fill)]
        a_mcq = []
        for c in need + fill:
            if len(a_mcq) == 10:
                break
            f = take(c, 'mcq')
            if f:
                a_mcq.append((c, f[0]))
        if len(b_items) < 7 or len(a_sa) < 10 or len(a_mcq) < 10:
            raise SystemExit(f'Not enough questions for paper {p + 1}')
        covered = set(b_chapters) | sa_chapters | {c for c, _ in a_mcq}
        coverage.append((p + 1, sorted(set(chapters) - covered)))
        a_mcq.sort(key=lambda x: x[0]); a_sa.sort(key=lambda x: x[0]); b_items.sort(key=lambda x: x[0])

        s1 = {'no': 1, 'title': 'Section A (compulsory): choose the correct answer.', 'marks': '10 × 1 = 10',
              'type': 'mcq', 'questions': []}
        for i, (c, it) in enumerate(a_mcq):
            q = build_question(it, f'1.{i + 1}'); q['note'] = f'Chapter {c}.'; s1['questions'].append(q)
        s2 = {'no': 2, 'title': 'Section A (compulsory): short answer questions (3 marks each).',
              'marks': '10 × 3 = 30', 'type': 'open', 'questions': []}
        for i, (c, it) in enumerate(a_sa):
            q = build_question(it, f'2.{i + 1}'); q['note'] = f'Chapter {c}.'; s2['questions'].append(q)
        s3 = {'no': 3, 'title': 'Section B: attempt any four of the seven questions (10 marks each).',
              'marks': '4 × 10 = 40', 'type': 'open', 'questions': []}
        for i, (c, la, sa1, sa2) in enumerate(b_items):
            parts = [build_question(it, 'x') for it in (la, sa1, sa2)]
            marks = (4, 3, 3)
            years = []
            for part in parts:
                for y in part.get('years') or []:
                    if y not in years:
                        years.append(y)
            q = {'id': f'3.{i + 1}', 'type': 'open',
                 'q': '\n'.join(f'({"abc"[j]}) {part["q"]} [{marks[j]}]' for j, part in enumerate(parts)),
                 'answer': '\n\n'.join(f'({"abc"[j]}) {part["answer"]}' for j, part in enumerate(parts)),
                 'note': f'Chapter {c}.'}
            if years:
                q['years'] = years
            s3['questions'].append(q)
        build_sci.write(f'paper-{p + 1}.json', {
            'subject': build_sci.SUBJECT, 'lesson': 900 + p + 1, 'title': f'Model Question Paper {p + 1}',
            'meta': 'Time: 2½ hours · Maximum marks: 80 · ICSE layout: Section A compulsory (40), Section B any four of seven (40) · Mathematics',
            'instructions': [
                'Section A is compulsory: Question 1 has ten MCQs (1 mark each) and Question 2 has ten short answers (3 marks each).',
                'Section B: attempt any four of the seven questions; each carries 10 marks, split as (a) 4, (b) 3 and (c) 3.',
                'Every paper covers all 22 chapters; Section B takes one chapter from each unit (Commercial Mathematics, Algebra, Coordinate Geometry, Geometry, Mensuration, Trigonometry, Statistics and Probability).',
                'The chapter of each question is shown for revision. Year tags show the CISCE papers in which the question appeared.'],
            'sections': [s1, s2, s3]})
    for n, missing in coverage:
        print(f'Paper {n}: chapters not covered: {missing or "none"}')
