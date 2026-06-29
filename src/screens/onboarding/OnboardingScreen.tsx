import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  Animated,
  ViewToken,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../constants/theme';

/**
 * 온보딩 플로우 (5단계)
 * @design/seemso_tab2_depth20_wireframe.png    — Slide 1: 지도 탐색
 * @design/seemso_depth31_dialogue.png          — Slide 2: NPC 롤플레잉
 * @design/seemso_depth20A_quiz_modal.png       — Slide 3: 추격자 퀴즈
 * @design/seemso_depth40_tabA_search.png       — Slide 4: GNB 안내
 * @design/seemso_depth30_search_main.png       — 카테고리 칩 색상 참조
 */

const { width, height } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  subtitle: string;
  visual: React.ReactNode;
  gradientColors: [string, string];
}

// ─── 슬라이드 비주얼 컴포넌트들 ────────────────────────────────────

// Slide 1: 지도 탐색 미니맵 — @design/seemso_tab2_depth20_wireframe.png
function MapVisual() {
  return (
    <View style={visual.mapContainer}>
      {/* 격자 배경 */}
      <View style={visual.mapGrid}>
        {/* 장소 아이콘 카드들 */}
        <View style={[visual.placeCard, { top: 20, left: 20 }]}>
          <Text style={visual.placeEmoji}>🏠</Text>
          <Text style={visual.placeLabel}>아파트</Text>
        </View>
        <View style={[visual.placeCard, { top: 20, right: 20 }]}>
          <Text style={visual.placeEmoji}>🛒</Text>
          <Text style={visual.placeLabel}>마트</Text>
        </View>
        <View style={[visual.placeCard, { bottom: 50, right: 20 }]}>
          <Text style={visual.placeEmoji}>🏥</Text>
          <Text style={visual.placeLabel}>병원</Text>
        </View>
        {/* 아바타 */}
        <View style={visual.avatar}>
          <Text style={visual.avatarEmoji}>🧑</Text>
        </View>
        {/* 추격자 */}
        <View style={visual.chaser}>
          <Text style={visual.chaserEmoji}>👾</Text>
        </View>
        {/* 조이스틱 힌트 */}
        <View style={visual.joystickHint}>
          <Text style={visual.joystickIcon}>🕹️</Text>
        </View>
        {/* XP 바 */}
        <View style={visual.xpBar}>
          <View style={visual.xpBarFill} />
        </View>
      </View>
    </View>
  );
}

// Slide 2: NPC 대화 — @design/seemso_depth31_dialogue.png
function DialogueVisual() {
  return (
    <View style={visual.dialogueContainer}>
      {/* 헤더 */}
      <View style={visual.dialogueHeader}>
        <View style={visual.categoryChip}>
          <Text style={visual.categoryChipText}>가정</Text>
        </View>
        <Text style={visual.dialogueTitle}>세탁기 고장 설명하기</Text>
        <Text style={visual.dialogueProgress}>3 / 7 대화</Text>
      </View>
      {/* NPC 메시지 */}
      <View style={visual.npcBubbleRow}>
        <View style={visual.npcAvatar}><Text>🤖</Text></View>
        <View style={visual.npcBubble}>
          <Text style={visual.npcText}>Hello! What seems to be{'\n'}the problem today?</Text>
        </View>
      </View>
      {/* 유저 메시지 */}
      <View style={visual.userBubbleRow}>
        <View style={visual.userBubble}>
          <Text style={visual.userText}>My washing machine{'\n'}is broken.</Text>
        </View>
      </View>
      {/* 응답 선택 */}
      <Text style={visual.replyLabel}>— 응답 선택 —</Text>
      <View style={visual.replyOption}>
        <Text style={visual.replyText}>It makes a loud noise and stops mid-cycle.</Text>
      </View>
    </View>
  );
}

// Slide 3: 추격자 퀴즈 — @design/seemso_depth20A_quiz_modal.png
function QuizVisual() {
  return (
    <View style={visual.quizContainer}>
      {/* 추격자 */}
      <View style={visual.chaserBadge}>
        <Text style={visual.chaserBadgeEmoji}>👾</Text>
      </View>
      <Text style={visual.quizCaption}>잡혔다! 퀴즈를 풀어야 탈출!</Text>
      {/* 타이머 바 */}
      <View style={visual.timerRow}>
        <Text style={visual.timerLabel}>남은 시간</Text>
        <Text style={visual.timerNumber}>18</Text>
      </View>
      <View style={visual.timerBar}>
        <View style={[visual.timerFill, { backgroundColor: Colors.success, width: '60%' }]} />
        <View style={[visual.timerFill, { backgroundColor: Colors.xpGoldDark, width: '25%' }]} />
        <View style={[visual.timerFill, { backgroundColor: Colors.danger, width: '15%' }]} />
      </View>
      {/* 문제 */}
      <Text style={visual.quizQuestion}>"Sofa"의 한국어 뜻은?</Text>
      {/* 보기 */}
      <View style={visual.optionsGrid}>
        {['소파', '의자', '침대', '책상'].map((opt, i) => (
          <View key={opt} style={[visual.optionBtn, i === 0 && visual.optionCorrect]}>
            <Text style={visual.optionText}>{opt}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// Slide 4: GNB 탭 안내 — @design/seemso_depth40_tabA_search.png GNB 참조
function GnbVisual() {
  const tabs = [
    { icon: '🏠', label: '홈', desc: '오늘의 목표와\n진척도 확인' },
    { icon: '🗺️', label: '장소', desc: '지도 탐험으로\n새 장소 발견' },
    { icon: '📋', label: '상황', desc: '원하는 상황을\n검색·집중 학습' },
    { icon: '🔍', label: '단어', desc: '학습 단어를\n모아 복습' },
    { icon: '⚙️', label: '설정', desc: '앱 환경\n설정' },
  ];
  return (
    <View style={visual.gnbContainer}>
      {tabs.map((tab) => (
        <View key={tab.label} style={visual.gnbItem}>
          <View style={visual.gnbIconWrap}>
            <Text style={visual.gnbIcon}>{tab.icon}</Text>
          </View>
          <Text style={visual.gnbLabel}>{tab.label}</Text>
          <Text style={visual.gnbDesc}>{tab.desc}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── 슬라이드 데이터 ───────────────────────────────────────────────
const SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    tag: '지도 기반 탐색',
    tagColor: Colors.success,
    title: '가상 세계를 탐험하며\n영어를 마스터해요',
    subtitle: '지도 위 아바타를 조이스틱으로 조종해 장소를 발견하고 실전 영어를 배워요.',
    visual: <MapVisual />,
    gradientColors: ['#ECFDF5', '#D1FAE5'],
  },
  {
    id: '2',
    tag: '실전 롤플레잉',
    tagColor: Colors.primary,
    title: 'NPC와 대화하며\n실제 상황을 연습해요',
    subtitle: 'AI NPC가 감정과 함께 반응해요. 음성 STT로 직접 말하고 즉시 피드백을 받아요.',
    visual: <DialogueVisual />,
    gradientColors: ['#EFF6FF', '#DBEAFE'],
  },
  {
    id: '3',
    tag: '게이미피케이션',
    tagColor: Colors.danger,
    title: '추격자를 피해 퀴즈를 풀고\n보상을 획득해요',
    subtitle: '타이머가 줄어드는 긴장감! 정답을 맞히면 XP와 배지를 획득해요.',
    visual: <QuizVisual />,
    gradientColors: ['#FFF5F5', '#FEE2E2'],
  },
  {
    id: '4',
    tag: '5가지 핵심 탭',
    tagColor: Colors.xpGoldDark,
    title: 'Seem_so의 모든 기능을\n한눈에 살펴봐요',
    subtitle: '홈에서 시작해 지도·상황·단어장을 넘나드는 학습 루프로 매일 성장해요.',
    visual: <GnbVisual />,
    gradientColors: ['#FFFBEB', '#FEF3C7'],
  },
];

// ─── 메인 컴포넌트 ────────────────────────────────────────────────
interface Props {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const goNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      onComplete();
    }
  };

  const isLast = currentIndex === SLIDES.length - 1;

  return (
    <SafeAreaView style={styles.safe}>
      {/* 건너뛰기 버튼 */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onComplete} style={styles.skipBtn} activeOpacity={0.7}>
          <Text style={styles.skipText}>건너뛰기</Text>
        </TouchableOpacity>
        <Text style={styles.stepIndicator}>{currentIndex + 1} / {SLIDES.length}</Text>
      </View>

      {/* 슬라이드 */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
          scrollX.setValue(e.nativeEvent.contentOffset.x);
        }}
        scrollEventThrottle={16}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <LinearGradient
            colors={item.gradientColors}
            style={styles.slide}
          >
            {/* 비주얼 영역 */}
            <View style={styles.visualArea}>{item.visual}</View>

            {/* 텍스트 영역 */}
            <View style={styles.textArea}>
              <View style={[styles.tagBadge, { backgroundColor: item.tagColor + '22' }]}>
                <Text style={[styles.tagText, { color: item.tagColor }]}>
                  [{item.tag}]
                </Text>
              </View>
              <Text style={styles.slideTitle}>{item.title}</Text>
              <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
            </View>
          </LinearGradient>
        )}
      />

      {/* 하단 영역 */}
      <View style={styles.bottomArea}>
        {/* 페이지 도트 인디케이터 */}
        <View style={styles.dotRow}>
          {SLIDES.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 24, 8],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.4, 1, 0.4],
              extrapolate: 'clamp',
            });
            const color = SLIDES[i].tagColor;
            return (
              <Animated.View
                key={i}
                style={[styles.dot, { width: dotWidth, opacity, backgroundColor: color }]}
              />
            );
          })}
        </View>

        {/* 다음 / 시작 버튼 */}
        <TouchableOpacity
          style={[
            styles.nextBtn,
            { backgroundColor: SLIDES[currentIndex].tagColor },
          ]}
          onPress={goNext}
          activeOpacity={0.85}
        >
          <Text style={styles.nextBtnText}>
            {isLast ? '🚀  Seem_so 시작하기' : '다음 →'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── 비주얼 스타일 ─────────────────────────────────────────────────
const visual = StyleSheet.create({
  // 지도 비주얼
  mapContainer: {
    width: width * 0.85,
    height: 220,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadow.md,
  },
  mapGrid: {
    flex: 1,
    backgroundColor: Colors.mapBg,
    position: 'relative',
    borderWidth: 1,
    borderColor: Colors.mapGrid,
  },
  placeCard: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: Radius.md,
    padding: 8,
    alignItems: 'center',
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 60,
  },
  placeEmoji: { fontSize: 24 },
  placeLabel: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2 },
  avatar: {
    position: 'absolute',
    bottom: 80,
    left: '40%',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 20 },
  chaser: {
    position: 'absolute',
    top: '35%',
    left: '42%',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FCA5A5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chaserEmoji: { fontSize: 18 },
  joystickHint: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  joystickIcon: { fontSize: 22 },
  xpBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: Colors.bgTertiary,
    flexDirection: 'row',
  },
  xpBarFill: {
    width: '65%',
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: Radius.full,
  },

  // 대화 비주얼
  dialogueContainer: {
    width: width * 0.85,
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadow.md,
    gap: Spacing.sm,
  },
  dialogueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.sm,
  },
  categoryChip: {
    backgroundColor: Colors.categoryHome + '33',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryChipText: { fontSize: Typography.xs, color: Colors.categoryHome, fontWeight: Typography.semibold },
  dialogueTitle: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.textPrimary, flex: 1 },
  dialogueProgress: { fontSize: Typography.xs, color: Colors.textSecondary },
  npcBubbleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  npcAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.bgTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  npcBubble: {
    backgroundColor: Colors.bgSecondary,
    borderRadius: Radius.md,
    borderTopLeftRadius: 4,
    padding: Spacing.sm,
    maxWidth: '75%',
  },
  npcText: { fontSize: Typography.sm, color: Colors.textPrimary, lineHeight: 18 },
  userBubbleRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  userBubble: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    borderTopRightRadius: 4,
    padding: Spacing.sm,
    maxWidth: '75%',
  },
  userText: { fontSize: Typography.sm, color: '#fff', lineHeight: 18 },
  replyLabel: { fontSize: Typography.xs, color: Colors.textTertiary, textAlign: 'center' },
  replyOption: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.sm,
  },
  replyText: { fontSize: Typography.xs, color: Colors.textPrimary },

  // 퀴즈 비주얼
  quizContainer: {
    width: width * 0.85,
    backgroundColor: '#fff',
    borderRadius: Radius.xl,
    padding: Spacing.base,
    alignItems: 'center',
    ...Shadow.lg,
    gap: Spacing.sm,
  },
  chaserBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FCA5A5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  chaserBadgeEmoji: { fontSize: 28 },
  quizCaption: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.textPrimary },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
  },
  timerLabel: { fontSize: Typography.xs, color: Colors.textSecondary },
  timerNumber: { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.textPrimary },
  timerBar: {
    flexDirection: 'row',
    width: '100%',
    height: 8,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  timerFill: { height: '100%' },
  quizQuestion: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    width: '100%',
  },
  optionBtn: {
    width: (width * 0.85 - Spacing.base * 2 - Spacing.sm) / 2,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  optionCorrect: {
    borderColor: Colors.success,
    borderStyle: 'dashed',
    backgroundColor: Colors.successBg,
  },
  optionText: { fontSize: Typography.base, fontWeight: Typography.medium, color: Colors.textPrimary },

  // GNB 비주얼
  gnbContainer: {
    flexDirection: 'row',
    width: width * 0.9,
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadow.md,
    justifyContent: 'space-around',
    gap: 4,
  },
  gnbItem: { alignItems: 'center', flex: 1 },
  gnbIconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  gnbIcon: { fontSize: 22 },
  gnbLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  gnbDesc: {
    fontSize: 9,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 13,
  },
});

// ─── 메인 스타일 ───────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    zIndex: 10,
  },
  skipBtn: { padding: Spacing.sm },
  skipText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  stepIndicator: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },

  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    gap: Spacing.xl,
  },

  visualArea: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    maxHeight: height * 0.42,
  },

  textArea: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.base,
  },
  tagBadge: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
  },
  tagText: { fontSize: Typography.sm, fontWeight: Typography.bold },
  slideTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.extrabold,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: Typography.lineHeightLg,
  },
  slideSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeightBase,
  },

  bottomArea: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.base,
    backgroundColor: 'transparent',
  },
  dotRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dot: {
    height: 8,
    borderRadius: Radius.full,
  },
  nextBtn: {
    borderRadius: Radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    ...Shadow.md,
  },
  nextBtnText: {
    color: '#fff',
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    letterSpacing: 0.3,
  },
});
