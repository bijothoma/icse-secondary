"""Model papers (80 marks) for History & Civics, Geography and Malayalam, drawn from the chapter sets.

History & Civics (2 hours): Part I (30) - Q1 sixteen MCQs, Q2 seven 2-mark answers; Part II - Section A Civics
(20: three questions, answer any two) and Section B History (30: five questions, answer any three). Each
Part II question is (i) 3 + (ii) 3 + (iii) 4 marks on one theme.
Geography (2 hours): Part I (30) - Q1 topographical-map skills (10), Q2 map of India (10), Q3 ten MCQs;
Part II (50): nine questions of 10 marks (2 + 2 + 3 + 3), answer any five.
Malayalam: see build_malayalam below.
"""
import build_sci
from build_ss import build_question


class Pool:
    def __init__(self, sources):
        self.by = {s['lesson']: s for s in sources}
        self.used = set()

    def free(self, lesson, key):
        return [(i, it) for i, it in enumerate(self.by[lesson].get(key) or []) if (lesson, key, i) not in self.used]

    def take(self, lessons, key, n=1, start=0):
        """Take n unused items of `key`, going through `lessons` in a rotation that starts at `start`."""
        got = []
        order = lessons[start % len(lessons):] + lessons[:start % len(lessons)]
        for _ in range(n):
            for l in order:
                f = self.free(l, key)
                if f:
                    i, it = f[0]
                    self.used.add((l, key, i)); got.append((l, it)); order = order[order.index(l) + 1:] + order[:order.index(l) + 1]
                    break
            else:
                raise SystemExit(f'ran out of {key} questions in {lessons}')
        return got


def q_of(item, qid, lesson=None):
    q = build_question(item, qid)
    if lesson is not None:
        q['note'] = f'Chapter {lesson}.'
    return q


def compound(qid, parts, marks, lesson):
    years = []
    for p in parts:
        for y in p.get('years') or []:
            if y not in years:
                years.append(y)
    out = {'id': qid, 'type': 'open',
           'q': '\n'.join(f'({"abcd"[j]}) {p["q"]} [{marks[j]}]' for j, p in enumerate(parts)),
           'answer': '\n\n'.join(f'({"abcd"[j]}) {p["answer"]}' for j, p in enumerate(parts)),
           'note': f'Chapter {lesson}.'}
    if years:
        out['years'] = years
    return out


HIST_A = [[1, 2], [3, 4], [5, 6]]            # Civics questions 3-5
HIST_B = [[7], [8, 9, 10], [11, 12, 13, 14, 15], [16, 17, 18], [19, 20, 21]]   # History questions 6-10


def build_history(sources):
    P = Pool(sources)
    groups = HIST_A + HIST_B
    for p in range(3):
        # Part II questions (i) 3 + (ii) 3 + (iii) 4, one theme each
        qs = []
        for gi, g in enumerate(groups):
            c = g[p % len(g)]
            # long answer from c (else from the group)
            (lc, la), = P.take([c] + [x for x in g if x != c], 'la')
            sas = P.take([lc] + [x for x in g if x != lc] + [x for x in range(7, 22) if x not in g and x != lc][:3], 'sa', 2)
            parts = [build_question(it, 'x') for it in (sas[0][1], sas[1][1], la)]
            qs.append(compound(None, parts, (3, 3, 4), lc))
        civ, his = qs[:3], qs[3:]
        for i, x in enumerate(civ): x['id'] = f'3.{i + 1}'
        for i, x in enumerate(his): x['id'] = f'4.{i + 1}'
        # Part I: short answers first, then MCQs for the chapters not yet covered
        covered = {int(x['note'].split()[1].rstrip('.')) for x in qs}
        vs_ch = [2, 3, 4, 5, 6] + [c for c in range(7, 22)]
        vs_ch = vs_ch[(p * 4) % len(vs_ch):] + vs_ch[:(p * 4) % len(vs_ch)]
        vs = []
        for c in vs_ch:
            if len(vs) == 7: break
            if c in covered: continue
            try:
                vs.append(P.take([c], 'vsa')[0]); covered.add(c)
            except SystemExit:
                pass
        for c in vs_ch:
            if len(vs) == 7: break
            if any(l == c for l, _ in vs): continue
            try:
                vs.append(P.take([c], 'vsa')[0]); covered.add(c)
            except SystemExit:
                pass
        vs.sort(key=lambda x: x[0])
        need = [c for c in range(1, 22) if c not in covered]
        rest = [c for c in range(1, 22) if c in covered]
        rest = rest[(p * 3) % len(rest):] + rest[:(p * 3) % len(rest)]
        mcq = []
        for c in need + rest:
            if len(mcq) == 16: break
            try:
                mcq.append(P.take([c], 'mcq')[0])
            except SystemExit:
                pass
        mcq.sort(key=lambda x: x[0])
        s1 = {'no': 1, 'title': 'Part I (compulsory): choose the correct answers.', 'marks': '16 × 1 = 16', 'type': 'mcq',
              'questions': [q_of(it, f'1.{i + 1}', l) for i, (l, it) in enumerate(mcq)]}
        s2 = {'no': 2, 'title': 'Part I (compulsory): short answers (2 marks each).', 'marks': '7 × 2 = 14', 'type': 'open', 'fixed': False,
              'questions': [q_of(it, f'2.{i + 1}', l) for i, (l, it) in enumerate(vs)]}
        s3 = {'no': 3, 'title': 'Part II, Section A (Civics): attempt any two questions (10 marks each).', 'marks': '2 × 10 = 20', 'type': 'open', 'questions': civ}
        s4 = {'no': 4, 'title': 'Part II, Section B (History): attempt any three questions (10 marks each).', 'marks': '3 × 10 = 30', 'type': 'open', 'questions': his}
        meta = 'Time: 2 hours · Maximum marks: 80 · ICSE History and Civics (H.C.G. Paper 1) layout · Part I (30), Part II (50)'
        instr = ['Part I is compulsory: Question 1 has sixteen MCQs and Question 2 seven answers of 2 marks.',
                 'Part II: attempt two questions from Section A (Civics) and three from Section B (History); each is 10 marks, split (a) 3, (b) 3 and (c) 4.',
                 'Every paper covers all three Civics themes (Parliament, Executive, Judiciary) and the five History themes (1857, nationalism, the mass movements and independence, the world wars, the UN and NAM).',
                 'The chapter of each question is shown for revision. Year tags show the CISCE papers in which the question appeared.']
        build_sci.write(f'paper-{p + 1}.json', {'subject': build_sci.SUBJECT, 'lesson': 901 + p, 'title': f'Model Question Paper {p + 1}',
                                                  'meta': meta, 'instructions': instr, 'sections': [s1, s2, s3, s4]})


GEO_Q = [[4], [5], [6], [7], [8], [9], [10], [11], [12]]   # Part II questions 4-12, one chapter each


def build_geography(sources):
    P = Pool(sources)
    for p in range(3):
        qs = []
        for gi, g in enumerate(GEO_Q):
            c = g[0]
            v = P.take([c], 'vsa', 2)
            s = P.take([c], 'sa', 2)
            parts = [build_question(it, 'x') for it in (v[0][1], v[1][1], s[0][1], s[1][1])]
            qs.append(compound(f'4.{gi + 1}', parts, (2, 2, 3, 3), c))
        # Part I
        q1 = P.take([1], 'vsa', 3) + P.take([2], 'vsa', 2)
        o = P.take([3], 'mcq', 10)
        mc = [P.take([c], 'mcq')[0] for c in [4, 5, 6, 7, 8, 9, 10, 11, 12, 3]]
        s1 = {'no': 1, 'title': 'Part I (compulsory): topographical map skills (answer all, 2 marks each).', 'marks': '5 × 2 = 10', 'type': 'open',
              'questions': [q_of(it, f'1.{i + 1}', l) for i, (l, it) in enumerate(q1)]}
        s2 = {'no': 2, 'title': 'Part I (compulsory): the Map of India (name and locate; 1 mark each).', 'marks': '10 × 1 = 10', 'type': 'mcq',
              'questions': [q_of(it, f'2.{i + 1}', l) for i, (l, it) in enumerate(o)]}
        s3 = {'no': 3, 'title': 'Part I (compulsory): choose the correct answers.', 'marks': '10 × 1 = 10', 'type': 'mcq',
              'questions': [q_of(it, f'3.{i + 1}', l) for i, (l, it) in enumerate(mc)]}
        s4 = {'no': 4, 'title': 'Part II: attempt any five questions (10 marks each).', 'marks': '5 × 10 = 50', 'type': 'open', 'questions': qs}
        build_sci.write(f'paper-{p + 1}.json', {
            'subject': build_sci.SUBJECT, 'lesson': 901 + p, 'title': f'Model Question Paper {p + 1}',
            'meta': 'Time: 2 hours · Maximum marks: 80 · ICSE Geography (H.C.G. Paper 2) layout · Part I (30), Part II (50)',
            'instructions': ['Part I is compulsory. The topographical map and outline map questions are asked here in written form, as the map sheets cannot be reproduced; practise them with a Survey of India sheet and an outline map of India.',
                             'Part II: attempt any five of the nine questions; each is 10 marks, split (a) 2, (b) 2, (c) 3 and (d) 3. The nine questions cover climate, soil, natural vegetation, water, minerals and energy, agriculture, industries, transport and waste management.',
                             'The chapter of each question is shown for revision. Year tags show the CISCE papers in which the question appeared.'],
            'sections': [s1, s2, s3, s4]})


def build(subject, sources):
    if subject == 'history':
        build_history(sources)
    elif subject == 'geography':
        build_geography(sources)
    elif subject == 'malayalam':
        build_malayalam(sources)


def build_malayalam(sources):
    import malayalam_papers
    malayalam_papers.build(sources)
