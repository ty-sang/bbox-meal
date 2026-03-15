import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getPreferences, savePreferences } from '../../../lib/api';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

const TASTE_OPTIONS = ['Spicy', 'Mild', 'Sweet', 'Savory', 'Sour', 'Umami', 'Low-sodium'];
const INGREDIENT_OPTIONS = [
  'Gluten', 'Dairy', 'Nuts', 'Shellfish', 'Eggs', 'Soy', 'Pork', 'Beef',
];

function ChipGroup({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (opt: string) => void;
}) {
  return (
    <View style={styles.chipSection}>
      <Text style={styles.chipSectionLabel}>{label}</Text>
      <View style={styles.chipRow}>
        {options.map((opt) => {
          const active = selected.includes(opt);
          return (
            <TouchableOpacity
              key={opt}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => onToggle(opt)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function toggle(arr: string[], item: string): string[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

export default function PreferencesScreen() {
  const qc = useQueryClient();
  const { data: saved, isLoading } = useQuery({
    queryKey: ['preferences'],
    queryFn: getPreferences,
  });

  const [tastes, setTastes] = useState<string[]>(saved?.tastes ?? []);
  const [avoid, setAvoid] = useState<string[]>(saved?.avoidIngredients ?? []);

  // Sync state when query resolves
  if (saved && tastes.length === 0 && saved.tastes.length > 0 && avoid.length === 0) {
    setTastes(saved.tastes);
    setAvoid(saved.avoidIngredients);
  }

  const { mutate: save, isPending } = useMutation({
    mutationFn: () => savePreferences({ tastes, avoidIngredients: avoid }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['preferences'] });
      Alert.alert('Saved', 'Your preferences have been updated.');
    },
    onError: (err: any) => Alert.alert('Error', err.message),
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Food Preferences</Text>
        <View style={{ width: 60 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: Spacing.xxl }} color={Colors.primary} />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.hint}>
            Tell us your taste preferences and any ingredients you'd like to avoid.
            We'll use this to personalise your menu recommendations.
          </Text>

          <ChipGroup
            label="Taste Preferences"
            options={TASTE_OPTIONS}
            selected={tastes}
            onToggle={(opt) => setTastes((prev) => toggle(prev, opt))}
          />

          <ChipGroup
            label="Avoid Ingredients"
            options={INGREDIENT_OPTIONS}
            selected={avoid}
            onToggle={(opt) => setAvoid((prev) => toggle(prev, opt))}
          />

          <TouchableOpacity
            style={[styles.saveBtn, isPending && styles.saveBtnDisabled]}
            onPress={() => save()}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>Save Preferences</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  backText: { color: Colors.primary, fontSize: FontSize.md, width: 60 },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textPrimary },
  scroll: { padding: Spacing.md, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  hint: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },
  chipSection: { gap: Spacing.sm },
  chipSectionLabel: { fontSize: FontSize.md, fontWeight: '600', color: Colors.textPrimary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: FontSize.sm, color: Colors.textPrimary },
  chipTextActive: { color: '#fff', fontWeight: '500' },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { color: '#fff', fontSize: FontSize.md, fontWeight: '600' },
});
