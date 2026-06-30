import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  ScrollView, TouchableOpacity, FlatList, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * 탭 3: 상황 검색 — 첫화면
 * @design/탭 3 첫화면.png
 *
 * 다크 테마 레이아웃:
 *  - 헤더: "Search Situations" + 🔥 스트릭 배지
 *  - 검색 바 + 🎤 마이크
 *  - 카테고리 필터 필 (가로 스크롤)
 *  - "5/21 Completed" 배지 + "Keep learning!"
 *  - 카테고리별 섹션 + 2열 카드 그리드
 */

const { width } = Dimensions.get('window');
const CARD_W = (width - 16 * 2 - 12) / 2;

// ─── 다크 컬러 팔레트 (@design/탭 3 첫화면.png) ─────────────────
const D = {
  bg:         '#0D0D1A',
  card:       '#1A1A2E',
  cardBorder: '#2D2D48',
  purple:     '#7C3AED',
  purpleLight:'#8B5CF6',
  green:      '#22C55E',
  greenBg:    'rgba(34,197,94,0.15)',
  orange:     '#F97316',
  text:       '#F9FAFB',
  textSub:    '#9CA3AF',
  textMuted:  '#6B7280',
  gold:       '#FBBF24',
};

// ─── 카테고리 ────────────────────────────────────────────────────
const CATEGORIES = [
  { id: 'all',      label: 'All',      color: D.purple },
  { id: 'home',     label: 'Home',     color: '#EC4899' },
  { id: 'hospital', label: 'Hospital', color: '#3B82F6' },
  { id: 'cafe',     label: 'Cafe',     color: '#F59E0B' },
  { id: 'hotel',    label: 'Hotel',    color: '#10B981' },
  { id: 'mart',     label: 'Mart',     color: '#8B5CF6' },
];

// ─── 시나리오 데이터 ─────────────────────────────────────────────
export interface Scenario {
  id:             number;
  category:       string;
  categoryLabel:  string;
  difficulty:     'Easy' | 'Normal' | 'Hard';
  stars:          number;
  title:          string;
  titleEn:        string;
  status:         'done' | 'in-progress' | 'locked';
  clearCount:     number;
  icon:           string;
  situation:      string;
  goal:           string;
  totalDialogues: number;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 1, category: 'home', categoryLabel: 'Home', difficulty: 'Easy', stars: 1,
    title: '세탁기 고장 수리 요청하기', titleEn: 'Explaining a Washer Breakdown',
    status: 'done', clearCount: 3, icon: '🔧',
    situation: 'The washing machine has stopped working. You need to explain the situation to a repair technician.',
    goal: 'Accurately describe symptoms like noise and drainage errors in English and request a repair.',
    totalDialogues: 7,
  },
  {
    id: 2, category: 'hospital', categoryLabel: 'Hospital', difficulty: 'Normal', stars: 2,
    title: '응급실에서 증상 설명하기', titleEn: 'Describing Symptoms in the ER',
    status: 'in-progress', clearCount: 2, icon: '🏥',
    situation: 'You are at the emergency room and need to explain your symptoms to the doctor.',
    goal: 'Clearly communicate your pain level, symptoms, and medical history in English.',
    totalDialogues: 6,
  },
  {
    id: 3, category: 'hotel', categoryLabel: 'Hotel', difficulty: 'Hard', stars: 3,
    title: '호텔 룸 업그레이드 요청하기', titleEn: 'Requesting a Hotel Room Upgrade',
    status: 'locked', clearCount: 0, icon: '🏨',
    situation: 'You want to request a room upgrade at the hotel front desk.',
    goal: 'Politely negotiate and request a room upgrade using appropriate hotel vocabulary.',
    totalDialogues: 5,
  },
  {
    id: 4, category: 'home', categoryLabel: 'Home', difficulty: 'Easy', stars: 1,
    title: '룸메이트에게 청소 분담 제안하기', titleEn: 'Proposing Chore Division',
    status: 'locked', clearCount: 0, icon: '🧹',
    situation: 'You want to discuss chore responsibilities with your roommate.',
    goal: 'Negotiate a fair division of household chores in a polite and assertive way.',
    totalDialogues: 6,
  },
  {
    id: 5, category: 'cafe', categoryLabel: 'Cafe', difficulty: 'Easy', stars: 1,
    title: '카페에서 커스텀 음료 주문하기', titleEn: 'Ordering a Custom Drink',
    status: 'in-progress', clearCount: 1, icon: '☕',
    situation: 'You are at a cafe and want to customize your drink order.',
    goal: 'Order a customized coffee drink with specific instructions in English.',
    totalDialogues: 4,
  },
  {
    id: 6, category: 'mart', categoryLabel: 'Mart', difficulty: 'Normal', stars: 2,
    title: '마트에서 물건 위치 묻기', titleEn: 'Asking for Item Locations',
    status: 'locked', clearCount: 0, icon: '🛒',
    situation: 'You cannot find an item at the supermarket and need to ask for help.',
    goal: 'Ask store staff for directions to specific items and understand their guidance.',
    totalDialogues: 5,
  },
];

const TOTAL_SCENARIOS   = 21;
const DONE_COUNT        = SCENARIOS.filter((s) => s.status === 'done').length;
const STREAK_DAYS       = 14;

interface Props {
  onSelectScenario: (s: Scenario) => void;
}

export default function SituationsScreen({ onSelectScenario }: Props) {
  const [activeCat, setActiveCat]   = useState('all');
  const [query,     setQuery]       = useState('');

  const filtered = SCENARIOS.filter((s) => {
    const matchCat  = activeCat === 'all' || s.category === activeCat;
    const matchQ    = query === '' || s.titleEn.toLowerCase().includes(query.toLowerCase()) || s.title.includes(query);
    return matchCat && matchQ;
  });

  // 카테고리별 그룹핑
  const sections = CATEGORIES.filter((c) => c.id !== 'all').map((c) => ({
    category: c,
    items: filtered.filter((s) => s.category === c.id),
  })).filter((s) => s.items.length > 0);

  return (
    <SafeAreaView style={s.safe}>
      {/* ── 헤더 ── */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Search Situations</Text>
        <View style={s.streakBadge}>
          <Text style={s.streakFire}>🔥</Text>
          <Text style={s.streakText}>{STREAK_DAYS} Days</Text>
        </View>
      </View>

      {/* ── 검색 바 ── */}
      <View style={s.searchWrap}>
        <View style={s.searchBar}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput
            style={s.searchInput}
            placeholder="Search for a situation"
            placeholderTextColor={D.textMuted}
            value={query} onChangeText={setQuery}
          />
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={s.micIcon}>🎤</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── 카테고리 필터 ── */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.catRow}
        style={s.catScroll}
      >
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[s.catPill, activeCat === c.id && { backgroundColor: D.purple }]}
            onPress={() => setActiveCat(c.id)}
            activeOpacity={0.8}
          >
            <Text style={[s.catPillText, activeCat === c.id && { color: '#fff' }]}>
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── 진행도 배지 ── */}
      <View style={s.progressRow}>
        <View style={s.doneBadge}>
          <Text style={s.doneBadgeText}>{DONE_COUNT}/{TOTAL_SCENARIOS} Completed</Text>
        </View>
        <Text style={s.keepLearning}>Keep learning!</Text>
      </View>

      {/* ── 시나리오 목록 ── */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.listContent}>
        {sections.length === 0 ? (
          <View style={s.emptyState}>
            <Text style={s.emptyIcon}>🔍</Text>
            <Text style={s.emptyText}>검색 결과가 없어요</Text>
          </View>
        ) : (
          sections.map(({ category, items }) => (
            <View key={category.id}>
              <Text style={s.sectionHeader}>{category.label}</Text>
              <View style={s.gridRow}>
                {items.map((item) => (
                  <ScenarioCard
                    key={item.id} item={item}
                    onPress={() => item.status !== 'locked' && onSelectScenario(item)}
                  />
                ))}
              </View>
            </View>
          ))
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── 시나리오 카드 (@design/탭 3 첫화면.png 카드 디자인) ─────────
function ScenarioCard({ item, onPress }: { item: Scenario; onPress: () => void }) {
  const isLocked = item.status === 'locked';
  const isDone   = item.status === 'done';

  return (
    <TouchableOpacity
      style={[cs.card, isLocked && cs.cardLocked]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* 썸네일 영역 */}
      <View style={cs.thumb}>
        {isDone && (
          <View style={cs.doneBadge}>
            <Text style={cs.doneBadgeText}>DONE</Text>
          </View>
        )}
        {isLocked && (
          <View style={cs.lockedOverlay}>
            <Text style={cs.lockedIcon}>🔒</Text>
          </View>
        )}
        <Text style={cs.thumbIcon}>{item.icon}</Text>
        {!isLocked && (
          <View style={cs.playBtn}>
            <Text style={cs.playIcon}>▶</Text>
          </View>
        )}
      </View>

      {/* 카드 정보 */}
      <View style={cs.info}>
        <Text style={cs.meta} numberOfLines={1}>
          {item.categoryLabel} · {item.difficulty}
        </Text>
        <Text style={cs.title} numberOfLines={2}>{item.titleEn}</Text>
        {/* 별점 */}
        <View style={cs.starRow}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Text key={i} style={[cs.star, i < item.stars && cs.starFilled]}>★</Text>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── 스타일 ──────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: D.bg },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: D.text },
  streakBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(249,115,22,0.15)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, gap: 4 },
  streakFire:  { fontSize: 14 },
  streakText:  { fontSize: 13, fontWeight: '700', color: D.orange },

  searchWrap:  { paddingHorizontal: 16, paddingBottom: 12 },
  searchBar:   { flexDirection: 'row', alignItems: 'center', backgroundColor: D.card, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, gap: 10, borderWidth: 1, borderColor: D.cardBorder },
  searchIcon:  { fontSize: 16 },
  searchInput: { flex: 1, fontSize: 14, color: D.text },
  micIcon:     { fontSize: 18 },

  catScroll:   { maxHeight: 44 },
  catRow:      { paddingHorizontal: 16, gap: 8, alignItems: 'center', paddingBottom: 4 },
  catPill:     { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: D.cardBorder, backgroundColor: D.card },
  catPillText: { fontSize: 13, fontWeight: '600', color: D.textSub },

  progressRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  doneBadge:      { backgroundColor: D.greenBg, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  doneBadgeText:  { fontSize: 12, fontWeight: '700', color: D.green },
  keepLearning:   { fontSize: 13, color: D.textSub },

  listContent:  { paddingHorizontal: 16, paddingTop: 4 },
  sectionHeader:{ fontSize: 18, fontWeight: '700', color: D.text, marginBottom: 12, marginTop: 4 },
  gridRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyIcon:  { fontSize: 40 },
  emptyText:  { fontSize: 16, color: D.textSub },
});

const cs = StyleSheet.create({
  card: {
    width: CARD_W,
    backgroundColor: D.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  cardLocked: { opacity: 0.55 },

  thumb: {
    height: CARD_W * 0.7,
    backgroundColor: '#1E1440',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  thumbIcon:    { fontSize: 42, zIndex: 1 },

  doneBadge:    { position: 'absolute', top: 8, left: 8, backgroundColor: D.green, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, zIndex: 5 },
  doneBadgeText:{ fontSize: 10, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },

  lockedOverlay:{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center', zIndex: 5 },
  lockedIcon:   { fontSize: 28 },

  playBtn:  { position: 'absolute', bottom: 10, right: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  playIcon: { fontSize: 12, color: '#fff', marginLeft: 2 },

  info:     { padding: 10, gap: 4 },
  meta:     { fontSize: 11, color: D.textMuted, fontWeight: '500' },
  title:    { fontSize: 13, fontWeight: '700', color: D.text, lineHeight: 18 },
  starRow:  { flexDirection: 'row', gap: 1, marginTop: 2 },
  star:     { fontSize: 12, color: D.cardBorder },
  starFilled:{ color: D.gold },
});
