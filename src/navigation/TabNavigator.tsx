import React from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Colors, Typography, Spacing } from '../constants/theme';

import HomeScreen from '../screens/tabs/HomeScreen';
import PlacesStack from './PlacesStack';
import SituationsScreen from '../screens/tabs/SituationsScreen';
import VocabScreen from '../screens/tabs/VocabScreen';
import SettingsScreen from '../screens/tabs/SettingsScreen';

/**
 * 하단 GNB (Global Navigation Bar)
 * @design/seemso_depth40_tabA_search.png — 탭 아이콘 및 라벨 배치 참조
 * @design/seemso_depth30_search_main.png — 탭 활성 색상, 하단 배치 참조
 * @design/탭 5 화면.png — 다크모드 GNB 참조
 *
 * 5탭 구성: 홈 | 장소 | 상황 | 단어 | 설정
 */

const Tab = createBottomTabNavigator();

const TAB_CONFIG = [
  { name: 'Home',       label: '홈',   icon: '🏠', component: HomeScreen },
  { name: 'Places',     label: '장소', icon: '🗺️', component: PlacesStack },
  { name: 'Situations', label: '상황', icon: '📋', component: SituationsScreen },
  { name: 'Vocab',      label: '단어', icon: '🔍', component: VocabScreen },
  { name: 'Settings',   label: '설정', icon: '⚙️', component: SettingsScreen },
];

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const config = TAB_CONFIG.find((t) => t.name === route.name);
        return {
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: Colors.gnbActive,
          tabBarInactiveTintColor: Colors.gnbInactive,
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabLabel,
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
              <Text style={styles.tabIcon}>{config?.icon}</Text>
            </View>
          ),
          tabBarLabel: config?.label ?? route.name,
        };
      }}
    >
      {TAB_CONFIG.map((t) => (
        <Tab.Screen key={t.name} name={t.name} component={t.component} />
      ))}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.gnbBg,
    borderTopColor: Colors.gnbBorder,
    borderTopWidth: 1,
    height: 64,
    paddingBottom: 8,
    paddingTop: 6,
  },
  tabLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
    marginTop: 0,
  },
  iconWrap: {
    width: 36,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  iconWrapActive: {
    backgroundColor: Colors.primaryBg,
  },
  tabIcon: { fontSize: 20 },
});
