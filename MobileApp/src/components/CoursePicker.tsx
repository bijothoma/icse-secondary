import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { Check } from './Check';
import { Muted } from './ui';
import { levels, subjects } from '../lib/data';
import { setCourse, toggleChosen, useAppState } from '../lib/store';
import { useTheme } from '../lib/theme';
import { lessonCount, levelOf } from '../lib/util';

/** Course and subject tick-boxes, used by the welcome page and by Settings. */
export function CoursePicker() {
  const t = useTheme();
  const st = useAppState();
  // ICSE has a single course, so it is selected for the student.
  useEffect(() => {
    if (levels.length === 1 && !st.course) setCourse(levels[0].id);
  }, [st.course]);
  const list = st.course ? subjects.filter((s) => levelOf(s).id === st.course) : [];
  const head = { color: t.text, fontSize: 18, fontWeight: '700', marginTop: 22 } as const;
  return (
    <>
      <Text style={head}>My course</Text>
      {levels.map((lv) => (
        <Check
          key={lv.id}
          label={lv.name + ' (' + lv.label + ')'}
          on={st.course === lv.id}
          onPress={() => setCourse(st.course === lv.id ? null : lv.id)}
        />
      ))}

      <Text style={head}>Subjects I plan to write</Text>
      {!st.course ? <Muted>Pick a course first.</Muted> : null}
      {st.course && list.length === 0 ? <Muted>No subjects added for this course yet.</Muted> : null}
      {list.map((s) => (
        <Check
          key={s.id}
          label={s.label || s.name}
          sub={(s.label ? s.name + ' · ' : '') + lessonCount(s)}
          on={st.chosen.indexOf(s.id) >= 0}
          onPress={() => toggleChosen(s.id)}
        />
      ))}
    </>
  );
}
