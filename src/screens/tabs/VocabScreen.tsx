import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../constants/theme';

/**
 * 탭 4: 나의 단어장 (Vocabulary Memorization)
 * @design/나만의 단어장.png — 다크 테마 암기 모드 참조
 *   - STUDY SESSION 진행 카드 (초록→보라 그라데이션 바)
 *   - Hide English / Hide Korean 토글
 *   - 단어 카드: 🔊 TTS · 가리기 커버 · 👁 reveal · ♥ 즐겨찾기
 *   - CURRENT GOAL 퍼플 그라데이션 카드
 */

// ─── 다크 테마 색상 (@design/나만의 단어장.png) ─────────────────
const D = {
  bg:            '#111827',
  card:          '#1F2937',
  cardBorder:    '#374151',
  purple:        '#7C3AED',
  purpleLight:   '#8B5CF6',
  purpleMid:     'rgba(124,58,237,0.25)',
  text:          '#F9FAFB',
  textSub:       '#D1D5DB',
  textMuted:     '#6B7280',
  cover:         '#374151',   // 가리기 커버 색상
  ttsBtn:        '#374151',
};

type HideMode  = 'english' | 'korean';
type MainTab   = 'search'  | 'my';

interface VocabWord {
  id:          number;
  word:        string;
  phonetic:    string;
  meaning:     string;
  pos:         string;
  example:     string;
  isFavorite:  boolean;
  isLearned:   boolean;
  hasShortcut: boolean;
}

// ─── 샘플 데이터 ─────────────────────────────────────────────────
const WORDS: VocabWord[] = [
  { id: 1, word: 'leak',       phonetic: '/liːk/',             meaning: '누수, 새다',      pos: '명사/동사 · 가정', example: '"There is a leak in the kitchen pipe."', isFavorite: false, isLearned: false, hasShortcut: true },
  { id: 2, word: 'meticulous', phonetic: '/məˈtɪk.jə.ləs/',   meaning: '꼼꼼한, 세심한',  pos: '형용사 · 성격',    example: '"She is meticulous about her work."',    isFavorite: true,  isLearned: true,  hasShortcut: false },
  { id: 3, word: 'redundant',  phonetic: '/rɪˈdʌn.dənt/',     meaning: '불필요한, 과잉',   pos: '형용사 · 직장',    example: '"The data was redundant."',              isFavorite: false, isLearned: false, hasShortcut: false },
  { id: 4, word: 'ubiquitous', phonetic: '/juːˈbɪk.wɪ.təs/', meaning: '어디에나 있는',    pos: '형용사 · 일반',    example: '"Smartphones are ubiquitous."',          isFavorite: false, isLearned: false, hasShortcut: false },
  { id: 5, word: 'resilient',  phonetic: '/rɪˈzɪl.i.ənt/',   meaning: '회복력이 있는',    pos: '형용사 · 심리',    example: '"She is resilient despite challenges."', isFavorite: false, isLearned: true,  hasShortcut: false },
  { id: 6, word: 'drain',      phonetic: '/dreɪn/',            meaning: '배수하다, 빠지다', pos: '동사 · 가정',      example: '"The sink won\'t drain properly."',      isFavorite: false, isLearned: true,  hasShortcut: true },
  { id: 7, word: 'repair',     phonetic: '/rɪˈper/',           meaning: '수리하다',         pos: '동사 · 가정',      example: '"Can you repair this machine?"',         isFavorite: false, isLearned: false, hasShortcut: true },
  { id: 8, word: 'sofa',       phonetic: '/soʊfə/',            meaning: '소파, 긴 의자',    pos: '명사 · 가구',      example: '"I sat on the sofa watching TV."',       isFavorite: true,  isLearned: true,  hasShortcut: true },
];

const TOTAL_WORDS   = 50;
const GOAL_WORDS    = 15;
const GOAL_CURRENT  = 12;
const LEARNED_COUNT = WORDS.filter((w) => w.isLearned).length;

// ─── 메인 컴포넌트 ───────────────────────────────────────────────
export default function VocabScreen() {
  const [activeTab,  setActiveTab]  = useState<MainTab>('my');
  const [query,      setQuery]      = useState('');
  const [expanded,   setExpanded]   = useState<number | null>(null);
  const [hideMode,   setHideMode]   = useState<HideMode>('english');
  const [favorites,  setFavorites]  = useState<Set<number>>(
    new Set(WORDS.filter((w) => w.isFavorite).map((w) => w.id))
  );
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  const isDark   = activeTab === 'my';
  const safeBg   = isDark ? D.bg : Colors.bgSecondary;
  const tabBarBg = isDark ? D.card : Colors.bgPrimary;
  const tabBorderColor = isDark ? D.cardBorder : Colors.border;

  const filtered = WORDS.filter(
    (w) => query === '' || w.word.toLowerCase().includes(query.toLowerCase()) || w.meaning.includes(query)
  );

  const toggleFavorite = (id: number) =>
    setFavorites((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const toggleReveal = (id: number) =>
    setRevealed((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: safeBg }]}>
      {/* ── 상단 탭 스위처 ── */}
      <View style={[styles.tabRow, { backgroundColor: tabBarBg, borderBottomColor: tabBorderColor }]}>
        {([['search', '단어 검색'], ['my', '나의 단어장']] as [MainTab, string][]).map(([t, label]) => {
          const isActive = activeTab === t;
          return (
            <TouchableOpacity
              key={t}
              style={[
                styles.tabBtn,
                isActive && (isDark ? { borderBottomColor: D.purple } : styles.tabBtnActive),
              ]}
              onPress={() => { setActiveTab(t); setRevealed(new Set()); }}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.tabBtnText,
                isDark && { color: D.textMuted },
                isActive && (isDark ? { color: D.purple, fontWeight: Typography.semibold } : styles.tabBtnTextActive),
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {activeTab === 'search'
        ? <SearchTab query={query} setQuery={setQuery} filtered={filtered} expanded={expanded} setExpanded={setExpanded} />
        : <MyVocabTab
            hideMode={hideMode} setHideMode={setHideMode}
            favorites={favorites} toggleFavorite={toggleFavorite}
            revealed={revealed} toggleReveal={toggleReveal}
          />
      }
    </SafeAreaView>
  );
}

// ════════════════════════════════════════════════════════════════
// 탭 A: 단어 검색
// ════════════════════════════════════════════════════════════════
interface SearchTabProps {
  query: string; setQuery: (v: string) => void;
  filtered: VocabWord[];
  expanded: number | null; setExpanded: (v: number | null) => void;
}
function SearchTab({ query, setQuery, filtered, expanded, setExpanded }: SearchTabProps) {
  return (
    <>
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="영어 단어나 뜻을 검색하세요 (예: leak)"
            placeholderTextColor={Colors.textTertiary}
            value={query} onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Text style={styles.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.searchHint}>영문/한국어 양방향 검색</Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.searchList}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isOpen = expanded === item.id;
          return (
            <TouchableOpacity
              style={styles.wordCard}
              activeOpacity={0.85}
              onPress={() => setExpanded(isOpen ? null : item.id)}
            >
              <View style={styles.wordRow}>
                <View style={styles.wordLeft}>
                  <Text style={styles.wordText}>{item.word}</Text>
                  <Text style={styles.phoneticText}>{item.phonetic}</Text>
                </View>
                <View style={styles.wordActions}>
                  <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
                    <Text style={styles.actionIcon}>🔊</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: item.isLearned ? Colors.successLight : Colors.warningLight }]}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.actionIcon}>{item.isLearned ? '✓' : '🏷️'}</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.meaningText}>{item.meaning}</Text>
              {item.pos !== '' && <Text style={styles.posText}>{item.pos}</Text>}
              {isOpen && item.example !== '' && (
                <View style={styles.exampleBox}>
                  <Text style={styles.exampleText}>{item.example}</Text>
                </View>
              )}
              {item.hasShortcut && (
                <TouchableOpacity style={styles.situationBtn} activeOpacity={0.8}>
                  <Text style={styles.situationBtnText}>🔗 이 상황 보기 →</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📖</Text>
            <Text style={styles.emptyTitle}>검색 결과가 없어요</Text>
            <Text style={styles.emptyDesc}>다른 단어로 검색해 보세요</Text>
          </View>
        }
      />
    </>
  );
}

// ════════════════════════════════════════════════════════════════
// 탭 B: 나의 단어장 (다크 테마 암기 모드)
// @design/나만의 단어장.png
// ════════════════════════════════════════════════════════════════
interface MyVocabTabProps {
  hideMode: HideMode; setHideMode: (m: HideMode) => void;
  favorites: Set<number>; toggleFavorite: (id: number) => void;
  revealed: Set<number>; toggleReveal: (id: number) => void;
}
function MyVocabTab({ hideMode, setHideMode, favorites, toggleFavorite, revealed, toggleReveal }: MyVocabTabProps) {
  const progressPct = LEARNED_COUNT / WORDS.length;
  const goalPct     = GOAL_CURRENT / GOAL_WORDS;

  return (
    <ScrollView style={dStyles.scroll} contentContainerStyle={dStyles.content} showsVerticalScrollIndicator={false}>

      {/* ── STUDY SESSION 카드 (@design/나만의 단어장.png 상단 카드) ── */}
      <View style={dStyles.sessionCard}>
        <View style={dStyles.sessionHeader}>
          <Text style={dStyles.sessionLabel}>STUDY SESSION</Text>
          <Text style={dStyles.sessionCount}>{LEARNED_COUNT} / {WORDS.length} words</Text>
        </View>
        {/* 초록→보라 그라데이션 진행 바 */}
        <View style={dStyles.progressTrack}>
          <LinearGradient
            colors={['#10B981', '#7C3AED']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={[dStyles.progressFill, { width: `${Math.round(progressPct * 100)}%` as any }]}
          />
        </View>
      </View>

      {/* ── Hide 토글 (@design/나만의 단어장.png 영어/한국어 숨기기 버튼) ── */}
      <View style={dStyles.toggleRow}>
        <TouchableOpacity
          style={[dStyles.toggleBtn, hideMode === 'english' && dStyles.toggleBtnActive]}
          onPress={() => setHideMode('english')}
          activeOpacity={0.8}
        >
          <Text style={[dStyles.toggleText, hideMode === 'english' && dStyles.toggleTextActive]}>
            영어 숨기기
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[dStyles.toggleBtn, hideMode === 'korean' && dStyles.toggleBtnActive]}
          onPress={() => setHideMode('korean')}
          activeOpacity={0.8}
        >
          <Text style={[dStyles.toggleText, hideMode === 'korean' && dStyles.toggleTextActive]}>
            한국어 숨기기
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── 단어 카드 목록 ── */}
      {WORDS.map((item) => {
        const isRevealed  = revealed.has(item.id);
        const isFav       = favorites.has(item.id);
        const showEnglish = hideMode === 'korean' || isRevealed;
        const showKorean  = hideMode === 'english' || isRevealed;

        return (
          <View key={item.id} style={dStyles.wordCard}>
            {/* TTS 버튼 */}
            <TouchableOpacity style={dStyles.ttsBtn} activeOpacity={0.8}>
              <Text style={dStyles.ttsBtnText}>🔊</Text>
            </TouchableOpacity>

            {/* 텍스트 영역 */}
            <View style={dStyles.wordCenter}>
              {/* 영어 단어 */}
              <View style={dStyles.wordTextRow}>
                {showEnglish ? (
                  <Text style={dStyles.wordEn}>{item.word}</Text>
                ) : (
                  <View style={dStyles.wordCover}>
                    <Text style={dStyles.wordCoverDot}>{'■'.repeat(item.word.length)}</Text>
                  </View>
                )}
              </View>
              {/* 한국어 뜻 */}
              <View style={dStyles.wordTextRow}>
                {showKorean ? (
                  <Text style={dStyles.wordKo}>{item.meaning}</Text>
                ) : (
                  <View style={[dStyles.wordCover, { width: item.meaning.length * 11 }]}>
                    <Text style={dStyles.wordCoverDot}>{'■'.repeat(Math.min(item.meaning.length, 8))}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* 우측 액션 버튼 */}
            <View style={dStyles.wordActions}>
              {/* 눈 아이콘: 가려진 쪽 reveal */}
              <TouchableOpacity style={dStyles.iconBtn} onPress={() => toggleReveal(item.id)} activeOpacity={0.8}>
                <Text style={dStyles.iconBtnText}>{isRevealed ? '🙈' : '👁'}</Text>
              </TouchableOpacity>
              {/* 즐겨찾기 */}
              <TouchableOpacity style={dStyles.iconBtn} onPress={() => toggleFavorite(item.id)} activeOpacity={0.8}>
                <Text style={[dStyles.iconBtnText, isFav && { color: D.purple }]}>
                  {isFav ? '♥' : '♡'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      {/* ── CURRENT GOAL 카드 (@design/나만의 단어장.png 하단 퍼플 카드) ── */}
      <LinearGradient
        colors={['#6D28D9', '#7C3AED']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={dStyles.goalCard}
      >
        <View style={dStyles.goalLeft}>
          <Text style={dStyles.goalLabel}>CURRENT GOAL</Text>
          <Text style={dStyles.goalTitle}>Daily Streak: {GOAL_WORDS} Words</Text>
          <Text style={dStyles.goalDesc}>
            Keep it up! You're only {GOAL_WORDS - GOAL_CURRENT} words away from{'\n'}unlocking today's reward medal.
          </Text>
          {/* 목표 진행 바 */}
          <View style={dStyles.goalTrack}>
            <View style={[dStyles.goalFill, { width: `${Math.round(goalPct * 100)}%` as any }]} />
          </View>
          <Text style={dStyles.goalCount}>{GOAL_CURRENT} / {GOAL_WORDS}</Text>
        </View>
        <Text style={dStyles.goalTrophy}>🏆</Text>
      </LinearGradient>

      <View style={{ height: Spacing.xxxl }} />
    </ScrollView>
  );
}

// ════════════════════════════════════════════════════════════════
// 스타일 — 라이트(검색 탭)
// ════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  safe: { flex: 1 },

  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1, paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabBtnActive:      { borderBottomColor: Colors.primary },
  tabBtnText:        { fontSize: Typography.base, fontWeight: Typography.medium, color: Colors.textTertiary },
  tabBtnTextActive:  { color: Colors.primary, fontWeight: Typography.semibold },

  searchRow: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
    backgroundColor: Colors.bgPrimary,
  },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.bgSecondary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    gap: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  searchIcon:  { fontSize: 16 },
  searchInput: { flex: 1, fontSize: Typography.sm, color: Colors.textPrimary },
  clearBtn:    { fontSize: 14, color: Colors.textTertiary, padding: 2 },
  searchHint:  { fontSize: Typography.xs, color: Colors.textTertiary, marginTop: 4, marginLeft: 4 },

  searchList: { padding: Spacing.base, gap: Spacing.sm, paddingBottom: Spacing.xxxl },

  wordCard: {
    backgroundColor: Colors.bgPrimary,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  wordRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  wordLeft: { flex: 1 },
  wordText: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  phoneticText: { fontSize: Typography.sm, color: Colors.textTertiary, marginTop: 1 },
  wordActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: {
    width: 44, height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgTertiary,
    alignItems: 'center', justifyContent: 'center',
  },
  actionIcon:   { fontSize: 18 },
  meaningText:  { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.textPrimary, marginBottom: 2 },
  posText:      { fontSize: Typography.xs, color: Colors.textSecondary, marginBottom: Spacing.sm },
  exampleBox: {
    backgroundColor: Colors.bgSecondary,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginTop: Spacing.sm, marginBottom: Spacing.sm,
    borderLeftWidth: 2, borderLeftColor: Colors.primaryLight,
  },
  exampleText:  { fontSize: Typography.sm, color: Colors.textSecondary, fontStyle: 'italic' },
  situationBtn: { marginTop: Spacing.sm, backgroundColor: Colors.primaryBg, borderRadius: Radius.sm, paddingVertical: 8, paddingHorizontal: Spacing.sm, alignSelf: 'flex-start' },
  situationBtnText: { fontSize: Typography.sm, color: Colors.primary, fontWeight: Typography.semibold },
  emptyState: { alignItems: 'center', paddingTop: Spacing.xxxl, gap: Spacing.sm },
  emptyIcon:  { fontSize: 48 },
  emptyTitle: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary },
  emptyDesc:  { fontSize: Typography.sm, color: Colors.textSecondary },
});

// ════════════════════════════════════════════════════════════════
// 다크 스타일 — 나의 단어장
// @design/나만의 단어장.png
// ════════════════════════════════════════════════════════════════
const dStyles = StyleSheet.create({
  scroll:   { flex: 1 },
  content:  { padding: Spacing.base, gap: Spacing.md },

  // STUDY SESSION 카드
  sessionCard: {
    backgroundColor: D.card,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  sessionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sessionLabel:  { fontSize: Typography.xs, fontWeight: Typography.bold, color: D.textMuted, letterSpacing: 1.2 },
  sessionCount:  { fontSize: Typography.sm, fontWeight: Typography.semibold, color: D.textSub },
  progressTrack: { height: 8, backgroundColor: D.cardBorder, borderRadius: Radius.full, overflow: 'hidden' },
  progressFill:  { height: '100%', borderRadius: Radius.full },

  // Hide 토글
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: D.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: D.cardBorder,
    padding: 4,
    gap: 4,
  },
  toggleBtn: {
    flex: 1, paddingVertical: 11,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  toggleBtnActive: { backgroundColor: D.purple },
  toggleText:      { fontSize: Typography.sm, fontWeight: Typography.medium, color: D.textMuted },
  toggleTextActive:{ color: '#fff', fontWeight: Typography.semibold },

  // 단어 카드
  wordCard: {
    backgroundColor: D.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: D.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.base,
    gap: Spacing.md,
  },
  ttsBtn: {
    width: 38, height: 38,
    borderRadius: Radius.full,
    backgroundColor: D.ttsBtn,
    alignItems: 'center', justifyContent: 'center',
  },
  ttsBtnText: { fontSize: 16 },

  wordCenter:   { flex: 1, gap: 4 },
  wordTextRow:  { minHeight: 22, justifyContent: 'center' },
  wordEn:       { fontSize: Typography.base, fontWeight: Typography.bold, color: D.text },
  wordKo:       { fontSize: Typography.sm, color: D.textSub },
  wordCover: {
    backgroundColor: D.cover,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    minWidth: 60,
  },
  wordCoverDot: { fontSize: 10, color: D.cover, letterSpacing: 2 },

  wordActions: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  iconBtn:     { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  iconBtnText: { fontSize: 20, color: D.textMuted },

  // CURRENT GOAL 카드
  goalCard: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  goalLeft:    { flex: 1, gap: 4 },
  goalLabel:   { fontSize: Typography.xs, fontWeight: Typography.bold, color: 'rgba(255,255,255,0.7)', letterSpacing: 1.2 },
  goalTitle:   { fontSize: Typography.lg, fontWeight: Typography.bold, color: '#fff' },
  goalDesc:    { fontSize: Typography.xs, color: 'rgba(255,255,255,0.8)', lineHeight: 18, marginTop: 2 },
  goalTrack:   { height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: Radius.full, overflow: 'hidden', marginTop: Spacing.sm },
  goalFill:    { height: '100%', backgroundColor: '#fff', borderRadius: Radius.full },
  goalCount:   { fontSize: Typography.xs, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  goalTrophy:  { fontSize: 36 },
});
