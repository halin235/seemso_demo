import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../constants/theme';
import NPCDialogueScreen from './dialogue/NPCDialogueScreen';

/**
 * 탭 3: 상황 검색 (Situation Search)
 * @design/seemso_depth30_search_main.png 참조
 * @design/seemso_depth31_dialogue.png 참조
 */

const CATEGORIES = [
  { id: 'all', label: '전체', color: Colors.primary },
  { id: 'home', label: '가정', color: Colors.categoryHome },
  { id: 'hospital', label: '병원', color: Colors.categoryHospital },
  { id: 'cafe', label: '카페', color: Colors.categoryCafe },
  { id: 'hotel', label: '호텔', color: Colors.categoryHotel },
  { id: 'mart', label: '마트', color: Colors.categoryMart },
];

const SCENARIOS = [
  {
    id: 1,
    category: 'home',
    categoryLabel: '가정',
    difficulty: '쉬움',
    stars: 3,
    title: '세탁기 고장을 수리기사에게 설명하기',
    status: 'mastered',
    clearCount: 3,
  },
  {
    id: 2,
    category: 'hospital',
    categoryLabel: '병원',
    difficulty: '보통',
    stars: 2,
    title: '응급실에서 증상 설명하기',
    status: 'in_progress',
    clearCount: 2,
  },
  {
    id: 3,
    category: 'hotel',
    categoryLabel: '호텔',
    difficulty: '어려움',
    stars: 3,
    title: '호텔 룸 업그레이드 요청하기',
    status: 'not_started',
    clearCount: 0,
  },
  {
    id: 4,
    category: 'home',
    categoryLabel: '룸메이트',
    difficulty: '쉬움',
    stars: 1,
    title: '룸메이트에게 청소 분담 제안하기',
    status: 'not_started',
    clearCount: 0,
  },
];

const categoryColor: Record<string, string> = {
  home: Colors.categoryHome,
  hospital: Colors.categoryHospital,
  cafe: Colors.categoryCafe,
  hotel: Colors.categoryHotel,
  mart: Colors.categoryMart,
};

interface ScenarioItem {
  id: number;
  category: string;
  categoryLabel: string;
  difficulty: string;
  stars: number;
  title: string;
  status: string;
  clearCount: number;
}

export default function SituationsScreen() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [activeScenario, setActiveScenario] = useState<ScenarioItem | null>(null);

  if (activeScenario) {
    return (
      <NPCDialogueScreen
        scenarioTitle={activeScenario.title}
        categoryLabel={activeScenario.categoryLabel}
        categoryColor={categoryColor[activeScenario.category] ?? Colors.primary}
        onBack={() => setActiveScenario(null)}
        onComplete={() => setActiveScenario(null)}
      />
    );
  }

  const filtered = SCENARIOS.filter((s) => {
    const matchCat = selectedCategory === 'all' || s.category === selectedCategory;
    const matchQuery = query === '' || s.title.includes(query);
    return matchCat && matchQuery;
  });

  return (
    <SafeAreaView style={styles.safe}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>상황 검색</Text>
      </View>

      {/* 검색 바 — @design/seemso_depth30_search_main.png */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="상황을 검색해 보세요 (예: 세탁기, 층간소음)"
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
      </View>

      {/* 카테고리 칩 — @design/seemso_depth30_search_main.png */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.chip,
                active
                  ? { backgroundColor: cat.color, borderColor: cat.color }
                  : { backgroundColor: '#fff', borderColor: Colors.border },
              ]}
              onPress={() => setSelectedCategory(cat.id)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipText, { color: active ? '#fff' : Colors.textSecondary }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity style={[styles.chip, { backgroundColor: '#fff', borderColor: Colors.border }]}>
          <Text style={[styles.chipText, { color: Colors.textSecondary }]}>→ 더보기</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* 시나리오 목록 */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.scenarioCard} activeOpacity={0.85} onPress={() => setActiveScenario(item)}>
            <View style={styles.scenarioTop}>
              <View style={styles.scenarioMeta}>
                {/* 카테고리 배지 — @design/seemso_depth30_search_main.png */}
                <View style={[styles.catBadge, { backgroundColor: (categoryColor[item.category] || Colors.primary) + '22' }]}>
                  <Text style={[styles.catBadgeText, { color: categoryColor[item.category] || Colors.primary }]}>
                    {item.categoryLabel}
                  </Text>
                </View>
                <View style={styles.diffBadge}>
                  {'⭐'.repeat(item.stars)}
                  <Text style={styles.diffText}> {item.difficulty}</Text>
                </View>
              </View>
              {item.status === 'mastered' && (
                <Text style={styles.masteredLabel}>완전 마스터</Text>
              )}
            </View>
            <Text style={styles.scenarioTitle}>{item.title}</Text>
            <View style={styles.scenarioBottom}>
              <View style={styles.starsRow}>
                {[1, 2, 3].map((s) => (
                  <Text key={s} style={{ color: s <= item.clearCount ? Colors.xpGoldDark : Colors.border }}>
                    ★
                  </Text>
                ))}
              </View>
              <Text style={styles.clearStatus}>
                {item.status === 'not_started' ? '미완료' : `clear_status: ${item.clearCount}`}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <Text style={styles.infiniteHint}>∶ 무한 스크롤 · 20개씩 로드</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgSecondary },
  header: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.bgPrimary,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },

  searchRow: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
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
  searchInput: {
    flex: 1,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
  },
  clearBtn: { fontSize: 14, color: Colors.textTertiary, padding: 2 },

  chips: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    backgroundColor: Colors.bgPrimary,
  },
  chip: {
    borderWidth: 1.5,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  chipText: { fontSize: Typography.sm, fontWeight: Typography.medium },

  list: { padding: Spacing.base, gap: Spacing.sm, paddingBottom: Spacing.xxxl },

  scenarioCard: {
    backgroundColor: Colors.bgPrimary,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  scenarioTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  scenarioMeta: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  catBadge: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  catBadgeText: { fontSize: Typography.xs, fontWeight: Typography.semibold },
  diffBadge: { flexDirection: 'row', alignItems: 'center' },
  diffText: { fontSize: Typography.xs, color: Colors.textSecondary },
  masteredLabel: {
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    fontWeight: Typography.medium,
  },
  scenarioTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    lineHeight: Typography.lineHeightBase,
  },
  scenarioBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  starsRow: { flexDirection: 'row', gap: 2 },
  clearStatus: { fontSize: Typography.xs, color: Colors.textTertiary },

  infiniteHint: {
    textAlign: 'center',
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    paddingVertical: Spacing.base,
  },
});
