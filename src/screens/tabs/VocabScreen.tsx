import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../constants/theme';

/**
 * 탭 4: 나의 단어장 (Word Repository)
 * @design/seemso_depth40_tabA_search.png 참조
 * @design/seemso_depth211_bottomsheet.png 참조
 */

const WORDS = [
  {
    id: 1,
    word: 'leak',
    phonetic: '/liːk/',
    meaning: '누수, 새다',
    pos: '명사/동사 · 가정 · 수리',
    example: '"There is a leak in the kitchen pipe."',
    hasShortcut: true,
    isLearned: false,
  },
  {
    id: 2,
    word: 'drain',
    phonetic: '/dreɪn/',
    meaning: '배수하다, 물이 빠지다',
    pos: '',
    example: '"예문 보기..."',
    hasShortcut: false,
    isLearned: true,
  },
  {
    id: 3,
    word: 'repair',
    phonetic: '/rɪˈper/',
    meaning: '수리하다, 고치다',
    pos: '',
    example: '',
    hasShortcut: false,
    isLearned: false,
  },
  {
    id: 4,
    word: 'sofa',
    phonetic: '/soʊfə/',
    meaning: '소파, 긴 의자',
    pos: '명사 · 가정 · 가구',
    example: '"I sat on the sofa watching TV."',
    hasShortcut: true,
    isLearned: true,
  },
];

type Tab = 'search' | 'my';

export default function VocabScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('search');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<number | null>(null);

  const filtered = WORDS.filter(
    (w) =>
      query === '' ||
      w.word.toLowerCase().includes(query.toLowerCase()) ||
      w.meaning.includes(query)
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* 탭 스위처 — @design/seemso_depth40_tabA_search.png */}
      <View style={styles.tabRow}>
        {(['search', 'my'] as Tab[]).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tabBtn, activeTab === t && styles.tabBtnActive]}
            onPress={() => setActiveTab(t)}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabBtnText, activeTab === t && styles.tabBtnTextActive]}>
              {t === 'search' ? '단어 검색' : '나의 단어장'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 검색 바 */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="영어 단어나 구문을 검색하세요 (예: leak)"
            placeholderTextColor={Colors.textTertiary}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Text style={styles.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.searchHint}>300ms 디바운싱 · 영문/한국어 양방향 검색</Text>
      </View>

      {/* 단어 목록 */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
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
                {/* 버튼 — @design/seemso_depth40_tabA_search.png 44px 히트박스 참조 */}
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

              {/* 상황 보기 버튼 */}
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
            <Text style={styles.emptyTitle}>등록된 표현이 없어요.</Text>
            <Text style={styles.emptyDesc}>대화를 통해 새로운 표현을 만나 보세요!</Text>
            <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.85}>
              <Text style={styles.primaryBtnText}>탭 2 장소로 이동 →</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgSecondary },

  tabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.bgPrimary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: Colors.primary },
  tabBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.medium,
    color: Colors.textTertiary,
  },
  tabBtnTextActive: { color: Colors.primary, fontWeight: Typography.semibold },

  searchRow: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
    backgroundColor: Colors.bgPrimary,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgSecondary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: Typography.sm, color: Colors.textPrimary },
  clearBtn: { fontSize: 14, color: Colors.textTertiary, padding: 2 },
  searchHint: {
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginTop: 4,
    marginLeft: 4,
  },

  list: { padding: Spacing.base, gap: Spacing.sm, paddingBottom: Spacing.xxxl },

  wordCard: {
    backgroundColor: Colors.bgPrimary,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  wordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  wordLeft: { flex: 1 },
  wordText: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  phoneticText: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  wordActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: { fontSize: 18 },

  meaningText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  posText: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },

  exampleBox: {
    backgroundColor: Colors.bgSecondary,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
    borderLeftWidth: 2,
    borderLeftColor: Colors.primaryLight,
  },
  exampleText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },

  // @design/seemso_depth40_tabA_search.png — 연한 파란 버튼 참조
  situationBtn: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.primaryBg,
    borderRadius: Radius.sm,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    alignSelf: 'flex-start',
  },
  situationBtnText: {
    fontSize: Typography.sm,
    color: Colors.primary,
    fontWeight: Typography.semibold,
  },

  emptyState: {
    alignItems: 'center',
    paddingTop: Spacing.xxxl,
    gap: Spacing.sm,
  },
  emptyIcon: { fontSize: 48 },
  emptyTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  emptyDesc: { fontSize: Typography.sm, color: Colors.textSecondary, textAlign: 'center' },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 13,
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.md,
  },
  primaryBtnText: { color: '#fff', fontWeight: Typography.semibold, fontSize: Typography.sm },
});
