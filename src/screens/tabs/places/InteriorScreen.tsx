import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../../constants/theme';

/**
 * 탭 2: 장소 내부 화면 (Depth 2.1)
 * @design/seemso_tab2_depth21_interior_wireframe.png 참조
 * @design/seemso_depth211_bottomsheet.png 참조 (단어 바텀시트)
 *
 * 구성 요소:
 *  - 방 배경 (베이지/갈색 인테리어)
 *  - 가구/사물 배치
 *  - 금색 핀 (#FCD34D) — 미학습 단어
 *  - 초록 핀 (#10B981) — 학습 완료
 *  - 단어 바텀시트 (핀 탭 시 표시)
 *  - 완전 정복 배너 (조건부)
 */

const { width, height } = Dimensions.get('window');

interface WordPin {
  id: number;
  word: string;
  phonetic: string;
  meaning: string;
  description: string;
  example: string;
  isLearned: boolean;
  x: number; // 화면 내 상대 위치 (%)
  y: number;
}

// 아파트 거실 단어 핀 데이터
// @design/seemso_tab2_depth21_interior_wireframe.png — 핀 번호 및 가구 참조
const WORD_PINS: WordPin[] = [
  {
    id: 1,
    word: 'sofa',
    phonetic: '/soʊfə/',
    meaning: '소파, 긴 의자',
    description: '가구의 일종으로 여러 명이 앉을 수 있는 의자',
    example: '"I sat on the sofa watching TV."',
    isLearned: false,
    x: 50,
    y: 62,
  },
  {
    id: 2,
    word: 'window',
    phonetic: '/ˈwɪndoʊ/',
    meaning: '창문',
    description: '빛과 공기가 들어오는 벽의 개구부',
    example: '"Please open the window."',
    isLearned: true,
    x: 20,
    y: 30,
  },
  {
    id: 3,
    word: 'television',
    phonetic: '/ˈtelɪvɪʒn/',
    meaning: 'TV, 텔레비전',
    description: '영상과 음성을 수신하는 전자 장치',
    example: '"Let\'s watch TV tonight."',
    isLearned: false,
    x: 68,
    y: 28,
  },
  {
    id: 4,
    word: 'remote control',
    phonetic: '/rɪˈmoʊt kənˈtroʊl/',
    meaning: '리모컨',
    description: 'TV 등을 원격으로 조작하는 장치',
    example: '"Where is the remote control?"',
    isLearned: false,
    x: 74,
    y: 22,
  },
  {
    id: 5,
    word: 'plant',
    phonetic: '/plænt/',
    meaning: '식물, 화분',
    description: '실내 장식용으로 키우는 식물',
    example: '"The plant needs watering."',
    isLearned: true,
    x: 10,
    y: 60,
  },
  {
    id: 6,
    word: 'coffee table',
    phonetic: '/ˈkɔːfi ˈteɪbl/',
    meaning: '탁자, 커피 테이블',
    description: '소파 앞에 놓는 낮은 테이블',
    example: '"Put the cup on the coffee table."',
    isLearned: true,
    x: 50,
    y: 76,
  },
];

interface Props {
  placeName?: string;
  onBack?: () => void;
  onStartNPC?: () => void;
}

export default function InteriorScreen({ placeName = '아파트 거실', onBack, onStartNPC }: Props) {
  const [selectedPin, setSelectedPin] = useState<WordPin | null>(null);

  const learnedCount = WORD_PINS.filter((p) => p.isLearned).length;
  const totalCount = WORD_PINS.length;
  const isAllLearned = learnedCount === totalCount;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* 헤더 — @design/seemso_tab2_depth21_interior_wireframe.png 상단 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>← 뒤로</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerIcon}>🏠</Text>
          <Text style={styles.headerTitle}>{placeName}</Text>
        </View>
        <View style={styles.progressBadge}>
          <Text style={styles.progressBadgeText}>
            {learnedCount}/{totalCount} 완료
          </Text>
        </View>
      </View>

      {/* 완전 정복 배너 — @design/seemso_tab2_depth21_interior_wireframe.png 점선 초록 배너 */}
      {isAllLearned && (
        <View style={styles.masterBanner}>
          <Text style={styles.masterBannerText}>🏆 이 장소 완전 정복! — 조건부 배너</Text>
        </View>
      )}

      {/* 방 내부 씬 */}
      <View style={styles.roomContainer}>
        {/* 방 배경 레이어들 */}
        <RoomBackground />

        {/* 단어 핀들 — @design/seemso_tab2_depth21_interior_wireframe.png 금색/초록 핀 참조 */}
        {WORD_PINS.map((pin) => (
          <TouchableOpacity
            key={pin.id}
            style={[
              styles.wordPin,
              {
                left: `${pin.x}%` as any,
                top: `${pin.y}%` as any,
                // 미학습: 금색 (#FCD34D), 완료: 초록 (#10B981)
                backgroundColor: pin.isLearned ? Colors.success : Colors.xpGold,
              },
            ]}
            onPress={() => setSelectedPin(pin)}
            activeOpacity={0.8}
          >
            <Text style={styles.pinNumber}>{pin.id}</Text>
            {!pin.isLearned && <View style={styles.newBadge}><Text style={styles.newBadgeText}>!</Text></View>}
          </TouchableOpacity>
        ))}
      </View>

      {/* 단어 바텀시트 — @design/seemso_depth211_bottomsheet.png 참조 */}
      <Modal
        visible={selectedPin !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedPin(null)}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setSelectedPin(null)}
        />
        {selectedPin && (
          <View style={styles.bottomSheet}>
            {/* 드래그 핸들 */}
            <View style={styles.sheetHandle} />

            {/* 단어 헤더 */}
            <View style={styles.sheetWordRow}>
              {/* 번호 배지 — @design/seemso_depth211_bottomsheet.png 금색 원 참조 */}
              <View style={[styles.sheetPinBadge, { backgroundColor: selectedPin.isLearned ? Colors.success : Colors.xpGold }]}>
                <Text style={styles.sheetPinNumber}>{selectedPin.id}</Text>
              </View>
              <View style={styles.sheetWordInfo}>
                <Text style={styles.sheetWord}>{selectedPin.word}</Text>
                <Text style={styles.sheetPhonetic}>{selectedPin.phonetic}</Text>
              </View>
              {/* 빠른 저장 버튼 */}
              <TouchableOpacity style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>🏷️</Text>
              </TouchableOpacity>
            </View>

            {/* 발음 버튼 — @design/seemso_depth211_bottomsheet.png 스피커+파형 참조 */}
            <View style={styles.sheetAudioRow}>
              <TouchableOpacity style={styles.audioBtn}>
                <Text style={styles.audioBtnIcon}>🔊</Text>
              </TouchableOpacity>
              <View style={styles.waveform}>
                {[3, 6, 9, 12, 8, 5, 10, 7, 4, 11, 6, 8].map((h, i) => (
                  <View key={i} style={[styles.waveBar, { height: h * 1.8 }]} />
                ))}
              </View>
              <View style={styles.speedBadge}>
                <Text style={styles.speedText}>1.0×</Text>
              </View>
            </View>

            {/* 의미 + 예문 */}
            <Text style={styles.sheetMeaning}>{selectedPin.meaning}</Text>
            <Text style={styles.sheetDesc}>{selectedPin.description}</Text>
            <Text style={styles.sheetExample}>{selectedPin.example}</Text>

            {/* 학습 시작 버튼 — @design/seemso_depth211_bottomsheet.png 파란 버튼 참조 */}
            <TouchableOpacity
              style={styles.startBtn}
              onPress={() => {
                setSelectedPin(null);
                onStartNPC?.();
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.startBtnText}>학습 시작하기 →</Text>
            </TouchableOpacity>

            <Text style={styles.sheetDismissHint}>아래로 스와이프하거나 배경을 터치해 닫기</Text>
          </View>
        )}
      </Modal>
    </SafeAreaView>
  );
}

// 방 배경 컴포넌트 — @design/seemso_tab2_depth21_interior_wireframe.png 인테리어 참조
function RoomBackground() {
  return (
    <View style={StyleSheet.absoluteFill}>
      {/* 천장/벽 영역 */}
      <View style={room.wallTop} />
      {/* 바닥 영역 */}
      <View style={room.floor} />

      {/* 창문 — 왼쪽 상단 */}
      <View style={[room.furniture, room.window]}>
        <View style={room.windowGrid}>
          {[0,1,2,3].map(i => <View key={i} style={room.windowPane} />)}
        </View>
        <Text style={room.furnitureLabel}>창문</Text>
      </View>

      {/* TV — 오른쪽 상단 */}
      <View style={[room.furniture, room.tv]}>
        <View style={room.tvScreen}>
          <Text style={room.tvIcon}>📺</Text>
        </View>
        <Text style={room.furnitureLabel}>TV</Text>
      </View>

      {/* 소파 — 중앙 */}
      <View style={[room.furniture, room.sofa]}>
        <Text style={room.sofaText}>소파</Text>
      </View>

      {/* 화분 — 왼쪽 */}
      <View style={[room.furniture, room.plant]}>
        <Text style={room.plantEmoji}>🪴</Text>
        <Text style={room.furnitureLabel}>화분</Text>
      </View>

      {/* 탁자 — 소파 앞 */}
      <View style={[room.furniture, room.table]}>
        <Text style={room.furnitureLabel}>탁자</Text>
      </View>
    </View>
  );
}

// 인테리어 스타일 — @design/seemso_tab2_depth21_interior_wireframe.png 베이지/갈색 배경 참조
const ROOM_H = height * 0.65;
const room = StyleSheet.create({
  wallTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ROOM_H * 0.48,
    backgroundColor: '#D4C5A9',
  },
  floor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: ROOM_H * 0.52,
    backgroundColor: '#B8956A',
  },
  furniture: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  window: {
    left: '8%',
    top: '8%',
    width: '28%',
    height: '30%',
    backgroundColor: '#B8D4E8',
    borderRadius: 4,
    borderWidth: 3,
    borderColor: '#8B7355',
  },
  windowGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    height: '100%',
  },
  windowPane: {
    width: '50%',
    height: '50%',
    borderWidth: 1,
    borderColor: '#8B7355',
  },
  tv: {
    right: '6%',
    top: '5%',
    width: '36%',
    height: '35%',
    backgroundColor: '#111827',
    borderRadius: 6,
    borderWidth: 4,
    borderColor: '#374151',
  },
  tvScreen: { width: '90%', height: '80%', alignItems: 'center', justifyContent: 'center' },
  tvIcon: { fontSize: 32 },
  sofa: {
    left: '25%',
    top: '50%',
    width: '50%',
    height: '22%',
    backgroundColor: '#6D28D9',
    borderRadius: 8,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  sofaText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  plant: {
    left: '4%',
    top: '52%',
    width: '14%',
    height: '28%',
    backgroundColor: 'transparent',
  },
  plantEmoji: { fontSize: 36 },
  table: {
    left: '30%',
    top: '74%',
    width: '40%',
    height: '14%',
    backgroundColor: '#92400E',
    borderRadius: 4,
  },
  furnitureLabel: {
    position: 'absolute',
    bottom: -18,
    fontSize: 11,
    color: '#374151',
    fontWeight: '500',
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#D4C5A9' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(17,24,39,0.85)',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  backBtn: { paddingRight: Spacing.sm },
  backBtnText: { color: '#fff', fontSize: Typography.sm, fontWeight: Typography.medium },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  headerIcon: { fontSize: 18 },
  headerTitle: { fontSize: Typography.base, fontWeight: Typography.semibold, color: '#fff' },
  progressBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  progressBadgeText: { fontSize: Typography.xs, color: '#fff', fontWeight: Typography.medium },

  // 완전 정복 배너 — @design/seemso_tab2_depth21_interior_wireframe.png 점선 배너
  masterBanner: {
    margin: Spacing.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.success,
    borderRadius: Radius.md,
    backgroundColor: Colors.successBg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  masterBannerText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.success,
  },

  roomContainer: {
    flex: 1,
    position: 'relative',
  },

  // 단어 핀 — @design/seemso_tab2_depth21_interior_wireframe.png 44px 히트박스
  wordPin: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -18,
    marginTop: -18,
    ...Shadow.md,
    zIndex: 10,
  },
  pinNumber: {
    color: '#fff',
    fontWeight: Typography.extrabold,
    fontSize: Typography.sm,
  },
  newBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newBadgeText: { color: '#fff', fontSize: 8, fontWeight: Typography.bold },

  // 오버레이
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlayDark,
  },

  // 바텀시트 — @design/seemso_depth211_bottomsheet.png 흰 시트
  bottomSheet: {
    backgroundColor: Colors.bgPrimary,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.base,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
    ...Shadow.lg,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.sm,
  },

  sheetWordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  // 번호 배지 — @design/seemso_depth211_bottomsheet.png ① 금색 배지 참조
  sheetPinBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetPinNumber: { color: '#fff', fontWeight: Typography.bold, fontSize: Typography.base },
  sheetWordInfo: { flex: 1 },
  sheetWord: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  sheetPhonetic: { fontSize: Typography.sm, color: Colors.textTertiary },
  saveBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { fontSize: 20 },

  // 발음 바 — @design/seemso_depth211_bottomsheet.png 스피커+파형+속도 참조
  sheetAudioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.bgSecondary,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  audioBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioBtnIcon: { fontSize: 20 },
  waveform: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 2 },
  waveBar: { width: 3, backgroundColor: Colors.primaryLight, borderRadius: 2 },
  speedBadge: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  speedText: { fontSize: Typography.xs, color: Colors.textSecondary },

  sheetMeaning: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  sheetDesc: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeightBase,
  },
  sheetExample: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    borderLeftWidth: 2,
    borderLeftColor: Colors.primaryLight,
    paddingLeft: Spacing.sm,
  },

  // 학습 시작 버튼 — @design/seemso_depth211_bottomsheet.png 파란 버튼
  startBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  startBtnText: { color: '#fff', fontWeight: Typography.bold, fontSize: Typography.base },
  sheetDismissHint: {
    textAlign: 'center',
    fontSize: Typography.xs,
    color: Colors.textTertiary,
  },
});
