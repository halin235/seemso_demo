import React, { useState } from 'react';
import SituationsScreen, { Scenario } from '../screens/tabs/SituationsScreen';
import SituationDetailScreen from '../screens/tabs/situations/SituationDetailScreen';
import SituationDialogueScreen from '../screens/tabs/situations/SituationDialogueScreen';

/**
 * 탭 3 씬 스택
 * list → detail → dialogue
 */
type Scene = 'list' | 'detail' | 'dialogue';

export default function SituationsStack() {
  const [scene,    setScene]    = useState<Scene>('list');
  const [scenario, setScenario] = useState<Scenario | null>(null);

  if (scene === 'dialogue' && scenario) {
    return (
      <SituationDialogueScreen
        scenario={scenario}
        onBack={() => setScene('detail')}
        onComplete={() => setScene('list')}
      />
    );
  }

  if (scene === 'detail' && scenario) {
    return (
      <SituationDetailScreen
        scenario={scenario}
        onBack={() => setScene('list')}
        onStart={() => setScene('dialogue')}
      />
    );
  }

  return (
    <SituationsScreen
      onSelectScenario={(s) => {
        setScenario(s);
        setScene('detail');
      }}
    />
  );
}
