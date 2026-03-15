import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../store/auth';
import { presentIntercomMessenger } from '../../../lib/intercom';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

interface MenuItemProps {
  emoji: string;
  label: string;
  onPress: () => void;
}

function MenuItem({ emoji, label, onPress }: MenuItemProps) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Text style={styles.menuEmoji}>{emoji}</Text>
      <Text style={styles.menuLabel}>{label}</Text>
      <Text style={styles.menuChevron}>›</Text>
    </TouchableOpacity>
  );
}

export default function AccountScreen() {
  const phone = useAuthStore((s) => s.phone);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/phone');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Profile header */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
          <Text style={styles.phoneText}>{phone ?? '—'}</Text>
          <Text style={styles.memberText}>Member</Text>
        </View>

        {/* Menu sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.sectionCard}>
            <MenuItem
              emoji="📍"
              label="Delivery Addresses"
              onPress={() => router.push('/(tabs)/account/addresses')}
            />
            <View style={styles.divider} />
            <MenuItem
              emoji="🎫"
              label="My Coupons"
              onPress={() => router.push('/(tabs)/account/coupons')}
            />
            <View style={styles.divider} />
            <MenuItem
              emoji="⭐"
              label="Points & Rewards"
              onPress={() => router.push('/(tabs)/account/points')}
            />
            <View style={styles.divider} />
            <MenuItem
              emoji="🍴"
              label="Food Preferences"
              onPress={() => router.push('/(tabs)/account/preferences')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.sectionCard}>
            <MenuItem
              emoji="💬"
              label="Live Chat"
              onPress={presentIntercomMessenger}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.md, paddingBottom: Spacing.xxl, gap: Spacing.md },
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 36 },
  phoneText: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.textPrimary },
  memberText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  section: { gap: Spacing.xs },
  sectionTitle: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textSecondary, marginLeft: Spacing.xs },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  menuEmoji: { fontSize: 20, width: 28 },
  menuLabel: { flex: 1, fontSize: FontSize.md, color: Colors.textPrimary },
  menuChevron: { fontSize: FontSize.xl, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.border, marginLeft: 60 },
  logoutBtn: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.error,
  },
  logoutText: { color: Colors.error, fontSize: FontSize.md, fontWeight: '600' },
});
