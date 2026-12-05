import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Crumbs, go, H1, Muted, Screen } from '../../../../components/ui';
import { subjects } from '../../../../lib/data';
import { Bookmark, toggleBookmark, useAppState } from '../../../../lib/store';
import { useTheme } from '../../../../lib/theme';

function Item({ b }: { b: Bookmark }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ marginTop: 12, padding: 14, borderRadius: 12, backgroundColor: t.card, borderWidth: 1, borderColor: t.border }}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable style={{ flex: 1 }} onPress={() => setOpen(!open)}>
          <Text style={{ color: t.text, fontSize: 17, lineHeight: 26, fontWeight: '600' }}>{b.q}</Text>
        </Pressable>
        <Pressable onPress={() => toggleBookmark(b)} accessibilityLabel="Remove bookmark" hitSlop={10}>
          <Ionicons name="bookmark" size={26} color={t.accent} />
        </Pressable>
      </View>
      <Pressable onPress={() => setOpen(!open)}>
        <Text style={{ color: t.accent, fontWeight: '600', marginTop: 8, fontSize: 15 }}>{open ? 'Hide answer' : 'Show answer'}</Text>
      </Pressable>
      {open ? (
        <View style={{ marginTop: 8, padding: 10, borderRadius: 10, backgroundColor: t.accentSoft }}>
          {b.answer.split('\n').map((line, i) => (
            <Text key={i} style={{ color: t.text, fontSize: 16, lineHeight: 25, marginBottom: 2 }}>{line}</Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Saved questions grouped by subject, then by lesson. */
export default function Bookmarks() {
  const t = useTheme();
  const { bookmarks } = useAppState();
  const groups: { key: string; subject: string; lesson: string; path: string; items: Bookmark[] }[] = [];
  subjects.forEach((s) => {
    s.lessons.forEach((l) => {
      const items = bookmarks.filter((b) => b.subjectId === s.id && b.lessonNo === l.no);
      if (items.length) groups.push({ key: s.id + '/' + l.no, subject: s.label || s.name, lesson: 'Lesson ' + l.no + ': ' + l.title, path: '/' + s.id + '/' + l.no + '/paper', items });
    });
  });
  return (
    <Screen>
      <Crumbs items={[['More', '/more'], ['Bookmarks', null]]} />
      <H1>Bookmarks</H1>
      {bookmarks.length === 0 ? (
        <Muted>Nothing saved yet. Tap the bookmark icon beside a question in a lesson paper, or on a flashcard, to keep it here.</Muted>
      ) : (
        groups.map((g) => (
          <View key={g.key} style={{ marginTop: 18 }}>
            <Text style={{ color: t.muted, fontSize: 13, fontWeight: '800', letterSpacing: 0.5 }}>{g.subject.toUpperCase()}</Text>
            <Pressable onPress={() => go(g.path)}>
              <Text style={{ color: t.accent, fontSize: 18, fontWeight: '700', lineHeight: 26 }}>{g.lesson + '  ›'}</Text>
            </Pressable>
            {g.items.map((b) => <Item key={b.id} b={b} />)}
          </View>
        ))
      )}
    </Screen>
  );
}
