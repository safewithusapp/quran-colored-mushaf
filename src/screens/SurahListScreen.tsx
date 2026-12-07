import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import chapters from '@/data/chapters.json';
import { APP_COLORS } from '@/theme/colors';

interface Chapter {
  id: number;
  name: string;
  transliteration: string;
  translation: string;
  type: string;
  total_verses: number;
}

const CHAPTERS = chapters as Chapter[];

// 📜 فهرس السور — ١١٤ سورة، يضغط أي وحدة يفتح صفحاتها
export default function SurahListScreen() {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <FlatList
        data={CHAPTERS}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }: { item: Chapter }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              navigation.navigate('SurahReader', { surahId: item.id })
            }
          >
            <View style={styles.numberBadge}>
              <Text style={styles.numberText}>{item.id}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.surahName}>{item.name}</Text>
              <Text style={styles.surahMeta}>
                {item.type === 'meccan' ? 'مكية' : 'مدنية'} ·{' '}
                {item.total_verses} آية
              </Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.backgroundLight,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: APP_COLORS.cardBorder,
  },
  numberBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: APP_COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  numberText: {
    color: APP_COLORS.gold,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    alignItems: 'flex-end',
  },
  surahName: {
    fontSize: 18,
    fontWeight: '700',
    color: APP_COLORS.textDark,
  },
  surahMeta: {
    fontSize: 13,
    color: '#7A7A7A',
    marginTop: 2,
  },
});
