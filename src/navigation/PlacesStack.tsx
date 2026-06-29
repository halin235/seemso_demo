import React, { useState } from 'react';
import MapScreen from '../screens/tabs/places/MapScreen';
import InteriorScreen from '../screens/tabs/places/InteriorScreen';
import NPCDialogueScreen from '../screens/tabs/dialogue/NPCDialogueScreen';

/**
 * 탭 2 내부 씬 스택
 * map → interior → npc-dialogue
 */
type Scene = 'map' | 'interior' | 'npc-dialogue';

interface Place {
  id: string;
  emoji: string;
  label: string;
  x: number;
  y: number;
  color: string;
  completedCount: number;
  totalCount: number;
}

export default function PlacesStack() {
  const [scene, setScene] = useState<Scene>('map');
  const [currentPlace, setCurrentPlace] = useState<Place | null>(null);

  if (scene === 'npc-dialogue') {
    return (
      <NPCDialogueScreen
        scenarioTitle="세탁기 고장 설명하기"
        categoryLabel={currentPlace ? currentPlace.label : '가정'}
        categoryColor="#10B981"
        onBack={() => setScene('interior')}
        onComplete={(words) => {
          // 단어장에 저장 후 맵으로 복귀
          setScene('map');
        }}
      />
    );
  }

  if (scene === 'interior' && currentPlace) {
    return (
      <InteriorScreen
        placeName={`${currentPlace.emoji} ${currentPlace.label} 거실`}
        onBack={() => setScene('map')}
        onStartNPC={() => setScene('npc-dialogue')}
      />
    );
  }

  return (
    <MapScreen
      onEnterPlace={(place) => {
        setCurrentPlace(place);
        setScene('interior');
      }}
    />
  );
}
