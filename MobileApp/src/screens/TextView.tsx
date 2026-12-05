import React from 'react';
import { Text, View } from 'react-native';
import { Btn, Crumbs, Screen, go } from '../components/ui';
import { loadJSON, LessonMeta, Subject } from '../lib/data';
import { FONT, useTheme } from '../lib/theme';
import { lessonPath } from '../lib/util';
import { lessonCrumbs } from './Menus';

type Part = [string, string];
type Block = { type: string; parts: Part[] };

/** A lesson or summary document. kind is 'text' (the lesson) or 'summary'; both use the same block format. */
export function TextView({ subject, lesson, kind, withEnglish }: {
  subject: Subject; lesson: LessonMeta; kind: 'text' | 'summary'; withEnglish: boolean;
}) {
  const t = useTheme();
  const doc = loadJSON((lesson as any)[kind]);
  const views = kind === 'summary' ? ['/summary', '/summary-en'] : ['/text', '/translation'];
  let hasEnglish = false;
  const blocks: { type: string; parts: Part[] }[] = [];
  (doc.blocks as Block[]).forEach((b) => {
    b.parts.forEach((p) => { if (p[0] === 'en') hasEnglish = true; });
    const parts: Part[] = [];
    b.parts.forEach((p) => {
      if (!withEnglish && p[0] === 'en') return;
      const last = parts[parts.length - 1];
      // Without English, sentences rejoin into one paragraph; poem lines keep their breaks.
      if (!withEnglish && last) {
        const poem = last[1].indexOf('\n') >= 0 || p[1].indexOf('\n') >= 0;
        parts[parts.length - 1] = ['ml', last[1] + (poem ? '\n' : ' ') + p[1]];
      } else {
        parts.push(p);
      }
    });
    if (parts.length) blocks.push({ type: b.type, parts });
  });
  const base = lessonPath(subject, lesson);
  return (
    <Screen>
      <Crumbs items={lessonCrumbs(subject, lesson)} />
      {blocks.map((b, i) => {
        const size = b.type === 'title' ? 26 : b.type === 'heading' ? 21 : FONT;
        const weight = b.type === 'title' || b.type === 'heading' ? '700' : '400';
        return (
          <Text key={i} style={{ color: t.text, fontSize: size, fontWeight: weight, lineHeight: size * 1.7, marginBottom: 10 }}>
            {b.parts.map((p, j) => (
              <Text
                key={j}
                style={p[0] === 'en' ? { color: t.muted, fontSize: size - 2, fontWeight: '400' } : undefined}
              >
                {(j ? '\n' : '') + p[1]}
              </Text>
            ))}
          </Text>
        );
      })}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
        {hasEnglish ? (
          <Btn title={withEnglish ? 'Hide English' : 'Show English'} onPress={() => go(base + views[withEnglish ? 0 : 1])} />
        ) : null}
        <Btn primary title="Model question paper" onPress={() => go(base + '/paper')} />
      </View>
    </Screen>
  );
}
