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

// Slide 2: 영상통화 AI 대화 — @design/탭 3 Main.png 참조
function VideoCallVisual() {
  return (
    <View style={visual.vcContainer}>
      {/* 영상 영역 */}
      <View style={visual.vcScreen}>
        <View style={visual.vcLiveBadge}>
          <View style={visual.vcLiveDot} />
          <Text style={visual.vcLiveText}>LIVE</Text>
        </View>
        <View style={visual.vcAvatar}>
          <Text style={visual.vcAvatarEmoji}>🤖</Text>
        </View>
        {/* NPC 이름 */}
        <Text style={visual.vcNpcName}>수리기사 NPC</Text>
        {/* 웨이브 (말하는 중) */}
        <View style={visual.vcWaveRow}>
          {[14, 22, 18, 26, 16].map((h, i) => (
            <View key={i} style={[visual.vcWaveBar, { height: h }]} />
          ))}
        </View>
      </View>
      {/* 자막 버블 */}
      <View style={visual.vcSubtitle}>
        <Text style={visual.vcSubtitleText}>"Can you describe the issue{'\n'}in more detail?"</Text>
      </View>
      {/* 셀프뷰 + 컨트롤 */}
      <View style={visual.vcControls}>
        <View style={visual.vcSelfView}><Text style={{ fontSize: 16 }}>🧑</Text></View>
        <View style={[visual.vcCtrlBtn, { backgroundColor: '#374151' }]}><Text>🎤</Text></View>
        <View style={[visual.vcCtrlBtn, { backgroundColor: '#EF4444' }]}><Text>📵</Text></View>
      </View>
    </View>
  );
}

// Slide 3: 나만의 단어장 — @design/나만의 단어장.png 참조
function VocabVisual() {
  const words = [
    { word: 'leak',       meaning: '누수, 새다',    fav: false },
    { word: 'meticulous', meaning: '꼼꼼한, 세심한', fav: true  },
    { word: 'resilient',  meaning: '회복력이 있는',  fav: false },
  ];
  return (
    <View style={visual.vocabContainer}>
      {/* 세션 헤더 */}
      <View style={visual.vocabHeader}>
        <Text style={visual.vocabSessionLabel}>STUDY SESSION</Text>
        <Text style={visual.vocabCount}>3 / 50 words</Text>
      </View>
      {/* 진행 바 */}
      <View style={visual.vocabProgressTrack}>
        <LinearGradient
          colors={['#10B981', '#7C3AED']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={visual.vocabProgressFill}
        />
      </View>
      {/* 토글 */}
      <View style={visual.vocabToggleRow}>
        <View style={visual.vocabToggleActive}><Text style={visual.vocabToggleTextActive}>영어 숨기기</Text></View>
        <View style={visual.vocabToggle}><Text style={visual.vocabToggleText}>한국어 숨기기</Text></View>
      </View>
      {/* 단어 카드 3개 */}
      {words.map((w) => (
        <View key={w.word} style={visual.vocabWordCard}>
          <View style={visual.vocabTtsBtn}><Text style={{ fontSize: 14 }}>🔊</Text></View>
          <View style={{ flex: 1 }}>
            {/* 영어 가리기 */}
            <View style={visual.vocabCover}><Text style={visual.vocabCoverText}>{'■'.repeat(w.word.length)}</Text></View>
            <Text style={visual.vocabKo}>{w.meaning}</Text>
          </View>
          <Text style={{ fontSize: 18, color: w.fav ? '#7C3AED' : '#374151' }}>{w.fav ? '♥' : '♡'}</Text>
        </View>
      ))}
    </View>
  );
}

// Slide 4: 알림 설정 — @design/홈 화면 Example.png 알림 카드 참조
function NotifVisual() {
  const days = ['월', '화', '수', '목', '금', '토', '일'];
  return (
    <View style={visual.notifContainer}>
      {/* 전화 아이콘 */}
      <View style={visual.notifPhoneWrap}>
        <View style={visual.notifPhoneCircle}>
          <Text style={{ fontSize: 36 }}>📞</Text>
        </View>
        <View style={visual.notifRing1} />
        <View style={visual.notifRing2} />
      </View>
      {/* 알림 카드 */}
      <View style={visual.notifCard}>
        <View style={visual.notifCardLeft}>
          <View style={visual.notifBell}><Text style={{ fontSize: 18 }}>🔔</Text></View>
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={visual.notifTime}>오후 13:02</Text>
          <View style={visual.notifDaysBadge}>
            <Text style={visual.notifDaysText}>매주 월·화·수·목·금·토·일</Text>
          </View>
        </View>
        {/* 토글 (ON 표시) */}
        <View style={visual.notifToggleOn}>
          <View style={visual.notifToggleThumb} />
        </View>
      </View>
      {/* 요일 pill */}
      <View style={visual.notifDayRow}>
        {days.map((d) => (
          <View key={d} style={visual.notifDayPill}>
            <Text style={visual.notifDayText}>{d}</Text>
          </View>
        ))}
      </View>
      <Text style={visual.notifCallHint}>📲 매일 정해진 시간에 알림이 도착해요!</Text>
    </View>
  );
}

// ─── 슬라이드 데이터 ───────────────────────────────────────────────
const SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    tag: '알림 설정',
    tagColor: Colors.xpGoldDark,
    title: '매일 정해진 시간에\n영어 공부 알림을 받아요',
    subtitle: '오늘 공부를 잊지 않도록 매일 정해진 시간에 알림(전화)을 받아보세요.',
    visual: <NotifVisual />,
    gradientColors: ['#FFFBEB', '#FEF3C7'],
  },
  {
    id: '2',
    tag: '지도 탐색',
    tagColor: Colors.success,
    title: '가상 세계를 탐험하며\n영어를 마스터해요',
    subtitle: '지도 위 아바타를 조이스틱으로 조종해 장소를 발견하고 실전 영어를 배워요.',
    visual: <MapVisual />,
    gradientColors: ['#ECFDF5', '#D1FAE5'],
  },
  {
    id: '3',
    tag: '상황 대화',
    tagColor: Colors.primary,
    title: 'AI NPC와 영상통화로\n실전 영어를 익혀요',
    subtitle: '실생활 상황을 가정한 AI와 대화하며 자연스러운 영어 표현을 익혀보세요.',
    visual: <VideoCallVisual />,
    gradientColors: ['#EFF6FF', '#DBEAFE'],
  },
  {
    id: '4',
    tag: '단어 복습',
    tagColor: '#7C3AED',
    title: '학습한 단어는 자동 저장,\n언제든 다시 복습해요',
    subtitle: '학습한 단어는 자동으로 저장되어 언제든 다시 복습할 수 있어요.',
    visual: <VocabVisual />,
    gradientColors: ['#F5F3FF', '#EDE9FE'],
  },
];

// ─── 메인 컴포넌트 ────────────────────────────────────────────────
interface Props {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  // ref로 즉시 추적 — onViewableItemsChanged가 웹에서 지연되는 문제 방지
  const currentIndexRef = useRef(0);
  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        currentIndexRef.current = viewableItems[0].index;
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const goNext = () => {
    // ref에서 최신 인덱스를 읽어 스크롤 직후에도 정확히 동작
    const next = currentIndexRef.current + 1;
    if (next < SLIDES.length) {
      currentIndexRef.current = next;   // 버튼 누를 때 즉시 ref 갱신
      setCurrentIndex(next);            // UI(도트·버튼 텍스트) 갱신
      flatListRef.current?.scrollToOffset({ offset: next * width, animated: true });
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
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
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

  // ── Slide 2: 영상통화 비주얼 ──────────────────────────────────
  vcContainer: { width: width * 0.82, gap: 10, alignItems: 'center' },
  vcScreen: {
    width: '100%', height: 160,
    backgroundColor: '#1A1440', borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative', overflow: 'hidden',
  },
  vcLiveBadge: { position: 'absolute', top: 10, left: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(239,68,68,0.85)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, gap: 4 },
  vcLiveDot:   { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  vcLiveText:  { fontSize: 10, fontWeight: '700', color: '#fff' },
  vcAvatar:    { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(124,58,237,0.3)', alignItems: 'center', justifyContent: 'center' },
  vcAvatarEmoji:{ fontSize: 36 },
  vcNpcName:   { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 6 },
  vcWaveRow:   { flexDirection: 'row', gap: 4, alignItems: 'center', marginTop: 6 },
  vcWaveBar:   { width: 4, borderRadius: 2, backgroundColor: '#7C3AED' },
  vcSubtitle:  { backgroundColor: '#1E3A5F', borderRadius: 12, padding: 12, width: '100%' },
  vcSubtitleText: { fontSize: 13, color: '#fff', textAlign: 'center', lineHeight: 19, fontWeight: '500' },
  vcControls:  { flexDirection: 'row', gap: 12, alignItems: 'center' },
  vcSelfView:  { width: 44, height: 44, borderRadius: 22, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  vcCtrlBtn:   { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },

  // ── Slide 3: 단어장 비주얼 (@design/나만의 단어장.png) ─────────
  vocabContainer: { width: width * 0.82, backgroundColor: '#1F2937', borderRadius: 16, padding: 14, gap: 10, borderWidth: 1, borderColor: '#374151' },
  vocabHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  vocabSessionLabel:{ fontSize: 10, fontWeight: '700', color: '#6B7280', letterSpacing: 1 },
  vocabCount:     { fontSize: 12, fontWeight: '600', color: '#9CA3AF' },
  vocabProgressTrack:{ height: 6, backgroundColor: '#374151', borderRadius: 3, overflow: 'hidden' },
  vocabProgressFill:{ height: '100%', width: '20%', borderRadius: 3 },
  vocabToggleRow: { flexDirection: 'row', backgroundColor: '#111827', borderRadius: 10, padding: 3, gap: 3 },
  vocabToggleActive:{ flex: 1, backgroundColor: '#7C3AED', borderRadius: 8, paddingVertical: 7, alignItems: 'center' },
  vocabToggle:    { flex: 1, borderRadius: 8, paddingVertical: 7, alignItems: 'center' },
  vocabToggleTextActive:{ fontSize: 11, fontWeight: '700', color: '#fff' },
  vocabToggleText:{ fontSize: 11, fontWeight: '600', color: '#6B7280' },
  vocabWordCard:  { backgroundColor: '#111827', borderRadius: 10, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#374151' },
  vocabTtsBtn:    { width: 32, height: 32, borderRadius: 16, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  vocabCover:     { backgroundColor: '#374151', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start', marginBottom: 3 },
  vocabCoverText: { fontSize: 10, color: '#374151', letterSpacing: 2 },
  vocabKo:        { fontSize: 12, color: '#D1D5DB' },

  // ── Slide 4: 알림 설정 비주얼 (@design/홈 화면 Example.png) ────
  notifContainer: { width: width * 0.82, alignItems: 'center', gap: 12 },
  notifPhoneWrap: { alignItems: 'center', justifyContent: 'center', width: 100, height: 100, position: 'relative' },
  notifPhoneCircle:{ width: 70, height: 70, borderRadius: 35, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  notifRing1:     { position: 'absolute', width: 84, height: 84, borderRadius: 42, borderWidth: 2, borderColor: 'rgba(249,115,22,0.3)', zIndex: 1 },
  notifRing2:     { position: 'absolute', width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: 'rgba(249,115,22,0.15)', zIndex: 0 },
  notifCard:      { width: '100%', backgroundColor: '#1F2937', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#374151' },
  notifCardLeft:  {},
  notifBell:      { width: 40, height: 40, borderRadius: 20, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  notifTime:      { fontSize: 18, fontWeight: '700', color: '#F9FAFB' },
  notifDaysBadge: { backgroundColor: 'rgba(124,58,237,0.2)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  notifDaysText:  { fontSize: 10, fontWeight: '600', color: '#7C3AED' },
  notifToggleOn:  { width: 42, height: 24, borderRadius: 12, backgroundColor: '#7C3AED', justifyContent: 'center', paddingHorizontal: 3 },
  notifToggleThumb:{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff', alignSelf: 'flex-end' },
  notifDayRow:    { flexDirection: 'row', gap: 6 },
  notifDayPill:   { width: 34, height: 34, borderRadius: 17, backgroundColor: '#7C3AED', alignItems: 'center', justifyContent: 'center' },
  notifDayText:   { fontSize: 11, fontWeight: '700', color: '#fff' },
  notifCallHint:  { fontSize: 12, color: Colors.xpGoldDark, fontWeight: '600', textAlign: 'center' },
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
