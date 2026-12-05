import React from 'react';
import { router } from 'expo-router';
import { CoursePicker } from '../components/CoursePicker';
import { Btn, H1, Muted, Screen } from '../components/ui';
import { finishOnboarding, useAppState } from '../lib/store';

/** First-run page: which course, and which subjects. The rest of the app shows only these. */
export default function Welcome() {
  const st = useAppState();
  const ready = !!st.course && st.chosen.length > 0;
  return (
    <Screen>
      <H1>Welcome to ICSE Refresher</H1>
      <Muted>Tell us what you are studying. We will show only your course and subjects, and build the games for them. You can change this later in More → Settings.</Muted>
      <CoursePicker />
      {ready ? (
        <Btn
          primary
          title="Start"
          onPress={() => {
            finishOnboarding();
            router.replace('/' as any);
          }}
        />
      ) : (
        <Muted>{'\n'}Pick a course and at least one subject to continue.</Muted>
      )}
    </Screen>
  );
}
