"""Full ICSE-layout model papers (80 marks, 2 hours) for Physics, Chemistry and Biology.

Section A (40 marks, compulsory): Question 1 - ten MCQs (1 mark each); Question 2 - ten short answers
(3 marks each).
Section B (40 marks): six questions of 10 marks each (a long answer [4] plus two short answers [3] + [3]
on the same chapter); attempt any four.
The three papers take their questions from the chapter practice sets and never share a question.
"""
import build_sci
from build_ss import build_question

PAPERS = 3
# syllabus units (chapter numbers) used to spread Section B over the whole course
UNITS = {
    'physics': [[1, 2, 3], [4, 5, 6], [7], [8, 9, 10], [11], [12]],
    'chemistry': [[1, 2], [3, 4], [5], [6, 7], [8, 9, 10], [11]],
    'biology': [[1, 2], [3, 4, 5, 6], [7, 8], [9, 10], [11], [12, 13, 14]],
}


def build_full_papers(sources):
    by_no = {s['lesson']: s for s in sources}
    order = [s['lesson'] for s in sources]
    used = set()

    def free(lesson, key):
        return [(i, it) for i, it in enumerate(by_no[lesson].get(key) or []) if (lesson, key, i) not in used]

    def take(lesson, key, n=1):
        picked = free(lesson, key)[:n]
        for i, _ in picked:
            used.add((lesson, key, i))
        return [it for _, it in picked]

    for p in range(PAPERS):
        rot = order[(p * 4) % len(order):] + order[:(p * 4) % len(order)]
        # Section B first: it needs a long answer and two short answers from one chapter
        ok = lambda l: len(free(l, 'la')) >= 1 and len(free(l, 'sa')) >= 2
        b_lessons = []
        for chs in UNITS.get(build_sci.SUBJECT, []):  # one Section B question from each syllabus unit
            for k in range(len(chs)):
                c = chs[(p + k) % len(chs)]
                if ok(c) and c not in b_lessons:
                    b_lessons.append(c)
                    break
        b_lessons += [l for l in rot if ok(l) and l not in b_lessons][:max(0, 6 - len(b_lessons))]
        if len(b_lessons) < 6:
            raise SystemExit(f'Not enough long answers for paper {p + 1}')
        b_items = []
        for l in sorted(b_lessons):
            la = take(l, 'la')[0]
            sa1, sa2 = take(l, 'sa', 2)
            b_items.append((l, la, sa1, sa2))
        # Section A short answers: one per chapter, rotating
        a_sa = []
        for l in [c for c in rot if c not in b_lessons] + [c for c in rot if c in b_lessons]:
            if len(a_sa) == 10:
                break
            f = take(l, 'sa')
            if f:
                a_sa.append((l, f[0]))
        k = 0
        while len(a_sa) < 10 and k < 200:
            f = take(rot[k % len(rot)], 'sa')
            k += 1
            if f:
                a_sa.append((rot[k % len(rot)], f[0]))
        a_mcq = []
        sa_ch = {c for c, _ in a_sa}
        need = [c for c in rot if c not in b_lessons and c not in sa_ch]
        for l in need + [c for c in rot if c not in need]:
            if len(a_mcq) == 10:
                break
            f = take(l, 'mcq')
            if f:
                a_mcq.append((l, f[0]))
        if len(a_mcq) < 10 or len(a_sa) < 10:
            raise SystemExit(f'Not enough questions for paper {p + 1}')
        a_mcq.sort(key=lambda x: x[0]); a_sa.sort(key=lambda x: x[0])

        s1 = {'no': 1, 'title': 'Section A (compulsory): choose the correct answer.', 'marks': '10 × 1 = 10',
              'type': 'mcq', 'questions': []}
        for i, (l, it) in enumerate(a_mcq):
            q = build_question(it, f'1.{i + 1}'); q['note'] = f'Chapter {l}.'; s1['questions'].append(q)
        s2 = {'no': 2, 'title': 'Section A (compulsory): short answer questions (3 marks each).',
              'marks': '10 × 3 = 30', 'type': 'open', 'questions': []}
        for i, (l, it) in enumerate(a_sa):
            q = build_question(it, f'2.{i + 1}'); q['note'] = f'Chapter {l}.'; s2['questions'].append(q)
        s3 = {'no': 3, 'title': 'Section B: attempt any four questions (10 marks each).',
              'marks': '4 × 10 = 40', 'type': 'open', 'questions': []}
        for i, (l, la, sa1, sa2) in enumerate(b_items):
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
                 'note': f'Chapter {l}.'}
            if years:
                q['years'] = years
            s3['questions'].append(q)
        build_sci.write(f'paper-{p + 1}.json', {
            'subject': build_sci.SUBJECT, 'lesson': 900 + p + 1, 'title': f'Model Question Paper {p + 1}',
            'meta': f'Time: 2 hours · Maximum marks: 80 · ICSE layout: Section A compulsory (40), Section B any four of six (40) · {build_sci.NAME}',
            'instructions': [
                'Section A is compulsory: Question 1 has ten MCQs (1 mark each) and Question 2 has ten short answers (3 marks each).',
                'Section B: attempt any four of the six questions; each carries 10 marks, split as (a) 4, (b) 3 and (c) 3.',
                'Questions are taken from the chapter practice sets; the chapter is shown for revision. Year tags show papers the question appeared in.',
                'Marks are an approximation of the CISCE pattern; the official marking scheme gives mark-wise credit.'],
            'sections': [s1, s2, s3]})
