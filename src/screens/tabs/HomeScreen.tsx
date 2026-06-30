import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, Switch, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * 탭 1: 홈 화면 (전면 개편)
 * @design/홈 화면 Example.png
 *
 * 레이아웃:
 *  1. 헤더  — "Seem So ____" + 🔥스트릭 + 👑Pro 배지
 *  2. 알림 설정 카드 — 시간 + 요일 + 토글 (state 관리)
 *  3. Let's start — 세로 타임라인 (done / active:퍼플그라디언트 / pending)
 *  4. 빠른 탐험 — 2×2 그리드
 *  5. 내 학습 현황 — XP / 단어 / 시나리오
 */

const { width } = Dimensions.get('window');
const CARD_W = (width - 16 * 3) / 2;

// ─── 다크 팔레트 (@design/홈 화면 Example.png) ──────────────────
const D = {
  bg:            '#13131F',
  card:          '#1E1E30',
  cardAlt:       '#252540',
  purple:        '#7C3AED',
  purpleEnd:     '#4F46E5',
  purpleBg:      'rgba(124,58,237,0.18)',
  purpleBadge:   'rgba(124,58,237,0.25)',
  orange:        '#F97316',
  orangeBg:      'rgba(249,115,22,0.15)',
  green:         '#10B981',
  greenBg:       'rgba(16,185,129,0.15)',
  text:          '#F9FAFB',
  textSub:       '#9CA3AF',
  textMuted:     '#6B7280',
  border:        '#2D2D48',
  doneCircle:    '#7C3AED',
  pendingCircle: '#374151',
  activeDot:     '#F9FAFB',
  timelineBar:   '#2D2D48',
};

// ─── 학습 스텝 데이터 ────────────────────────────────────────────
type StepStatus = 'done' | 'active' | 'pending';
interface Step {
  id:     number;
  title:  string;
  desc:   string;
  status: StepStatus;
}

const STEPS: Step[] = [
  { id: 1, title: 'Before 롤플레잉', desc: '상황별로 롤플레잉을 해봅시다',          status: 'done'    },
  { id: 2, title: '문장 학습',        desc: '상황별 문장들을 해봅시다',               status: 'active'  },
  { id: 3, title: '단어 학습',        desc: '상황별 단어를 학습해봅시다',             status: 'pending' },
  { id: 4, title: '반복 학습',        desc: '오늘 배운 표현들을 빠르게 리플레이',     status: 'pending' },
];

const QUICK_ITEMS = [
  { id: 1, icon: '🗺️', label: '지도',   bg: 'rgba(16,185,129,0.15)'  },
  { id: 2, icon: '🔍', label: '상황',   bg: 'rgba(124,58,237,0.15)'  },
  { id: 3, icon: '📖', label: '단어',   bg: 'rgba(251,191,36,0.15)'  },
  { id: 4, icon: '🎮', label: '퀴즈',   bg: 'rgba(239,68,68,0.15)'   },
];

// ─── 오늘의 문장 데이터 ──────────────────────────────────────────
type UserType = 'new' | 'returning';

interface SentenceItem {
  id:        number;
  en:        string;
  kr:        string;
  situation: string;       // 상황 카테고리 라벨
  category:  string;       // 탭 3 시나리오 연결용 카테고리 id
  forNew:    boolean;      // true = 신규 사용자 추천
}

const SENTENCES: SentenceItem[] = [
  // 신규 사용자용 — 쉽고 일상적인 문장
  { id: 1, en: 'My washing machine is broken.',             kr: '세탁기가 고장났어요.',               situation: '가정 · 수리',    category: 'home',     forNew: true  },
  { id: 2, en: 'Could I get a menu, please?',              kr: '메뉴판 좀 주시겠어요?',               situation: '카페 · 주문',    category: 'cafe',     forNew: true  },
  { id: 3, en: 'Where is the nearest pharmacy?',           kr: '가장 가까운 약국이 어디인가요?',       situation: '병원 · 길찾기',  category: 'hospital', forNew: true  },
  { id: 4, en: "I'd like to check in, please.",            kr: '체크인 하고 싶어요.',                  situation: '호텔 · 프런트',  category: 'hotel',    forNew: true  },
  // 기존 사용자용 — 복습 문장 (고급)
  { id: 5, en: 'It makes a loud noise and stops mid-cycle.', kr: '큰 소리가 나다가 중간에 멈춰요.',   situation: '가정 · 증상 설명', category: 'home',    forNew: false },
  { id: 6, en: 'Can you describe the issue in more detail?', kr: '좀 더 자세히 설명해 주시겠어요?',   situation: '상황 · 확인',    category: 'home',     forNew: false },
  { id: 7, en: 'I have a sharp pain in my lower back.',    kr: '허리 아랫부분에 날카로운 통증이 있어요.', situation: '병원 · 증상',  category: 'hospital', forNew: false },
  { id: 8, en: "I'd like to request a room upgrade.",      kr: '객실 업그레이드를 요청하고 싶어요.',   situation: '호텔 · 요청',    category: 'hotel',    forNew: false },
];

const DAYS_ALL = ['월', '화', '수', '목', '금', '토', '일'];

const DONE_COUNT  = STEPS.filter((s) => s.status === 'done').length;
const TOTAL_STEPS = STEPS.length;

// ────────────────────────────────────────────────────────────────
export default function HomeScreen() {
  // ─── 사용자 유형 (신규 / 기존) — 추후 API/AsyncStorage 연동 ──
  const [userType, setUserType] = useState<UserType>('new');

  // ─── 오늘의 문장 (userType 기반 랜덤 1개) ────────────────────
  const todaySentence = useMemo<SentenceItem>(() => {
    const pool = SENTENCES.filter((s) => s.forNew === (userType === 'new'));
    return pool[Math.floor(Math.random() * pool.length)];
  }, [userType]);

  // ─── 알림 설정 상태 ───────────────────────────────────────────
  const [notifOn,     setNotifOn]     = useState(false);
  const [notifHour,   setNotifHour]   = useState(13);
  const [notifMinute, setNotifMinute] = useState(2);
  const [notifDays,   setNotifDays]   = useState<string[]>(DAYS_ALL);

  const period    = notifHour < 12 ? '오전' : '오후';
  const displayH  = notifHour === 0 ? 12 : notifHour > 12 ? notifHour : notifHour;
  const timeStr   = `${period} ${String(displayH).padStart(2, '0')}:${String(notifMinute).padStart(2, '0')}`;
  const daysStr   = notifDays.length === 7 ? '매주 ' + notifDays.join('·') : notifDays.join('·');

  const toggleDay = (d: string) =>
    setNotifDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>

        {/* ══ 1. 헤더 (@design/홈 화면 Example.png) ══ */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            <Text style={s.appName}>Seem So <Text style={s.appNameLine}>{'_____'}</Text></Text>
          </View>
          <View style={s.headerRight}>
            <View style={s.streakBadge}>
              <Text style={s.streakFire}>🔥</Text>
              <Text style={s.streakNum}>1</Text>
            </View>
            <View style={s.proBadge}>
              <Text style={s.proText}>👑 Pro</Text>
            </View>
          </View>
        </View>

        <Text style={s.greeting}>오늘 공부, 시작해봐요!</Text>

        {/* ══ 2. 알림 설정 카드 ══ */}
        <View style={s.notifCard}>
          {/* 왼쪽 뮤트 원 */}
          <View style={s.notifMuteCircle}>
            <Text style={s.notifMuteIcon}>🔔</Text>
          </View>

          {/* 중앙: 시간 + 요일 */}
          <View style={s.notifCenter}>
            <Text style={s.notifTime}>{timeStr}</Text>
            <View style={s.notifDaysBadge}>
              <Text style={s.notifDaysText}>{daysStr}</Text>
            </View>
          </View>

          {/* 오른쪽: 토글 */}
          <Switch
            value={notifOn}
            onValueChange={setNotifOn}
            trackColor={{ false: D.border, true: D.purple }}
            thumbColor="#fff"
          />
        </View>

        {/* 요일 선택 (토글 ON 시 확장) */}
        {notifOn && (
          <View style={s.dayRow}>
            {DAYS_ALL.map((d) => (
              <TouchableOpacity
                key={d}
                style={[s.dayPill, notifDays.includes(d) && s.dayPillActive]}
                onPress={() => toggleDay(d)}
                activeOpacity={0.8}
              >
                <Text style={[s.dayPillText, notifDays.includes(d) && s.dayPillTextActive]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ══ 3. Let's start 타임라인 ══ */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Let's start</Text>
          <Text style={s.sectionCount}>{DONE_COUNT}/{TOTAL_STEPS} 완료</Text>
        </View>

        <View style={s.timeline}>
          {STEPS.map((step, idx) => {
            const isLast   = idx === STEPS.length - 1;
            return (
              <View key={step.id} style={s.timelineRow}>
                {/* 왼쪽 — 원 + 연결선 */}
                <View style={s.timelineLeft}>
                  <StepCircle status={step.status} />
                  {!isLast && <View style={[s.timelineLine, step.status === 'done' && s.timelineLineDone]} />}
                </View>

                {/* 오른쪽 — 카드 */}
                <View style={s.timelineCardWrap}>
                  <StepCard step={step} />
                </View>
              </View>
            );
          })}
        </View>

        {/* ══ 4. 오늘의 문장 + 빠른 탐험 ══ */}
        <View style={s.sectionHeaderRow}>
          <Text style={s.quickTitle}>빠른 탐험</Text>
          {/* 사용자 유형 토글 (개발 확인용 → 추후 숨김) */}
          <TouchableOpacity
            style={s.userTypePill}
            onPress={() => setUserType((p) => p === 'new' ? 'returning' : 'new')}
            activeOpacity={0.8}
          >
            <Text style={s.userTypePillText}>
              {userType === 'new' ? '👋 신규' : '🔁 복습'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 오늘의 문장 카드 */}
        <TouchableOpacity activeOpacity={0.88} style={s.sentenceCardWrap}>
          <LinearGradient
            colors={['#1E1440', '#252550']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={s.sentenceCard}
          >
            {/* 왼쪽 포인트 바 */}
            <View style={s.sentenceAccent} />

            <View style={s.sentenceBody}>
              {/* 라벨 */}
              <View style={s.sentenceLabelRow}>
                <View style={[s.sentenceBadge, { backgroundColor: userType === 'new' ? 'rgba(16,185,129,0.2)' : 'rgba(124,58,237,0.2)' }]}>
                  <Text style={[s.sentenceBadgeText, { color: userType === 'new' ? D.green : D.purple }]}>
                    {userType === 'new' ? '✨ 오늘의 추천 문장' : '🔁 복습이 필요한 문장'}
                  </Text>
                </View>
                <Text style={s.sentenceSituation}>{todaySentence.situation}</Text>
              </View>

              {/* 영어 문장 */}
              <Text style={s.sentenceEn}>"{todaySentence.en}"</Text>

              {/* 한국어 뜻 */}
              <Text style={s.sentenceKr}>{todaySentence.kr}</Text>

              {/* 바로 학습하기 버튼 */}
              <TouchableOpacity style={s.studyBtn} activeOpacity={0.85}>
                <LinearGradient
                  colors={[D.purple, D.purpleEnd]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={s.studyBtnGradient}
                >
                  <Text style={s.studyBtnText}>바로 학습하기 →</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* 컴팩트 퀵 버튼 행 */}
        <View style={s.quickRow}>
          {QUICK_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[s.quickItem, { backgroundColor: item.bg }]}
              activeOpacity={0.8}
            >
              <Text style={s.quickItemIcon}>{item.icon}</Text>
              <Text style={s.quickItemLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ══ 5. 내 학습 현황 ══ */}
        <View style={s.xpCard}>
          <Text style={s.xpTitle}>🏆 내 학습 현황</Text>
          <View style={s.xpRow}>
            {[
              { value: '1,240', label: '총 XP' },
              { value: '37',    label: '저장 단어' },
              { value: '12',    label: '완료 시나리오' },
            ].map((item, i) => (
              <React.Fragment key={item.label}>
                {i > 0 && <View style={s.xpDivider} />}
                <View style={s.xpItem}>
                  <Text style={s.xpValue}>{item.value}</Text>
                  <Text style={s.xpLabel}>{item.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── 타임라인 원 ─────────────────────────────────────────────────
function StepCircle({ status }: { status: StepStatus }) {
  if (status === 'done') {
    return (
      <View style={[c.circle, c.circleDone]}>
        <Text style={c.checkIcon}>✓</Text>
      </View>
    );
  }
  if (status === 'active') {
    return (
      <View style={[c.circle, c.circleActive]}>
        <View style={c.activeDot} />
      </View>
    );
  }
  return <View style={[c.circle, c.circlePending]} />;
}

// ─── 타임라인 카드 ───────────────────────────────────────────────
function StepCard({ step }: { step: Step }) {
  if (step.status === 'active') {
    return (
      <LinearGradient
        colors={[D.purple, D.purpleEnd]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={c.cardActive}
      >
        <Text style={c.cardActiveTitle}>{step.title}</Text>
        <Text style={c.cardActiveDesc}>{step.desc}</Text>
      </LinearGradient>
    );
  }
  return (
    <View style={[c.card, step.status === 'done' && c.cardDone]}>
      <Text style={[c.cardTitle, step.status === 'done' && c.cardTitleDone]}>{step.title}</Text>
      <Text style={[c.cardDesc,  step.status === 'done' && c.cardDescDone]}>{step.desc}</Text>
    </View>
  );
}

// ─── 스타일 — 메인 ───────────────────────────────────────────────
const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: D.bg },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },

  // 헤더
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  headerLeft:  { flex: 1 },
  appName:     { fontSize: 22, fontWeight: '700', color: D.text },
  appNameLine: { color: D.textMuted },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  streakBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: D.orangeBg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, gap: 3 },
  streakFire:  { fontSize: 13 },
  streakNum:   { fontSize: 13, fontWeight: '700', color: D.orange },
  proBadge:    { backgroundColor: D.greenBg, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  proText:     { fontSize: 13, fontWeight: '700', color: D.green },

  greeting: { fontSize: 20, fontWeight: '700', color: D.text, marginBottom: 16 },

  // 알림 카드
  notifCard: {
    backgroundColor: D.card,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: D.border,
  },
  notifMuteCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: D.border, alignItems: 'center', justifyContent: 'center' },
  notifMuteIcon:   { fontSize: 20 },
  notifCenter:     { flex: 1, gap: 5 },
  notifTime:       { fontSize: 20, fontWeight: '700', color: D.text },
  notifDaysBadge:  { backgroundColor: D.purpleBadge, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  notifDaysText:   { fontSize: 11, fontWeight: '600', color: D.purple },

  // 요일 선택 행
  dayRow:         { flexDirection: 'row', gap: 6, marginBottom: 16, flexWrap: 'wrap' },
  dayPill:        { width: 38, height: 38, borderRadius: 19, backgroundColor: D.card, borderWidth: 1, borderColor: D.border, alignItems: 'center', justifyContent: 'center' },
  dayPillActive:  { backgroundColor: D.purple, borderColor: D.purple },
  dayPillText:    { fontSize: 12, fontWeight: '600', color: D.textMuted },
  dayPillTextActive:{ color: '#fff' },

  // Let's start 헤더
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle:  { fontSize: 20, fontWeight: '700', color: D.text },
  sectionCount:  { fontSize: 13, color: D.textSub, fontWeight: '500' },

  // 타임라인
  timeline: { gap: 0, marginBottom: 24 },
  timelineRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  timelineLeft: { alignItems: 'center', width: 30 },
  timelineLine: { width: 2, flex: 1, minHeight: 20, backgroundColor: D.timelineBar, marginTop: 4, marginBottom: 4, borderRadius: 1, borderStyle: 'solid' },
  timelineLineDone: { backgroundColor: D.purple },
  timelineCardWrap: { flex: 1, paddingBottom: 12 },

  // 빠른 탐험 헤더
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  quickTitle:       { fontSize: 16, fontWeight: '600', color: D.text },
  userTypePill:     { backgroundColor: D.card, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 1, borderColor: D.border },
  userTypePillText: { fontSize: 12, fontWeight: '600', color: D.textSub },

  // 오늘의 문장 카드
  sentenceCardWrap: { marginBottom: 12, borderRadius: 18, overflow: 'hidden' },
  sentenceCard:     { flexDirection: 'row', borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(124,58,237,0.3)' },
  sentenceAccent:   { width: 4, backgroundColor: D.purple },
  sentenceBody:     { flex: 1, padding: 16, gap: 10 },
  sentenceLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sentenceBadge:    { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  sentenceBadgeText:{ fontSize: 11, fontWeight: '700' },
  sentenceSituation:{ fontSize: 11, color: D.textMuted },
  sentenceEn:       { fontSize: 17, fontWeight: '700', color: D.text, lineHeight: 25 },
  sentenceKr:       { fontSize: 13, color: D.textSub, lineHeight: 19 },
  studyBtn:         { alignSelf: 'flex-start', borderRadius: 20, overflow: 'hidden', marginTop: 2 },
  studyBtnGradient: { paddingHorizontal: 16, paddingVertical: 9 },
  studyBtnText:     { fontSize: 13, fontWeight: '700', color: '#fff' },

  // 컴팩트 퀵 버튼 행
  quickRow:       { flexDirection: 'row', gap: 8, marginBottom: 20 },
  quickItem:      { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: D.border },
  quickItemIcon:  { fontSize: 22 },
  quickItemLabel: { fontSize: 11, fontWeight: '600', color: D.text },

  // XP 현황
  xpCard:    { backgroundColor: D.card, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: D.border },
  xpTitle:   { fontSize: 15, fontWeight: '600', color: D.text, marginBottom: 14 },
  xpRow:     { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  xpItem:    { alignItems: 'center' },
  xpValue:   { fontSize: 22, fontWeight: '800', color: D.purple },
  xpLabel:   { fontSize: 11, color: D.textSub, marginTop: 3 },
  xpDivider: { width: 1, height: 36, backgroundColor: D.border },
});

// ─── 스타일 — 타임라인 원 + 카드 ────────────────────────────────
const c = StyleSheet.create({
  // 원
  circle:        { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  circleDone:    { backgroundColor: D.doneCircle },
  circleActive:  { backgroundColor: D.card, borderWidth: 2.5, borderColor: '#fff' },
  circlePending: { backgroundColor: D.pendingCircle, borderWidth: 2, borderColor: D.border },
  activeDot:     { width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff' },
  checkIcon:     { color: '#fff', fontSize: 14, fontWeight: '800' },

  // 카드 — 완료 (흐릿)
  card:          { backgroundColor: D.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: D.border },
  cardDone:      { opacity: 0.55 },
  cardTitle:     { fontSize: 15, fontWeight: '700', color: D.text, marginBottom: 3 },
  cardTitleDone: { color: D.textSub },
  cardDesc:      { fontSize: 13, color: D.textSub, lineHeight: 19 },
  cardDescDone:  { color: D.textMuted },

  // 카드 — 활성 (퍼플 그라디언트)
  cardActive:      { borderRadius: 14, padding: 16 },
  cardActiveTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 4 },
  cardActiveDesc:  { fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 19 },
});
