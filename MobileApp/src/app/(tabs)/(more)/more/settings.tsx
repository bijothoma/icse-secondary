import React from 'react';
import { CoursePicker } from '../../../../components/CoursePicker';
import { Crumbs, H1, Muted, Screen } from '../../../../components/ui';

export default function Settings() {
  return (
    <Screen>
      <Crumbs items={[['More', '/more'], ['Settings', null]]} />
      <H1>Settings</H1>
      <Muted>
        Choose your course and the subjects you plan to write. The app shows only these, and the games, flashcards and progress follow
        them. You can change this any time. Everything is saved on this phone.
      </Muted>
      <CoursePicker />
    </Screen>
  );
}
