import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

interface Address {
  id: string;
  name: string;
  line1: string;
  city: string;
  zip: string;
  isDefault: boolean;
}

const DEMO_ADDRESSES: Address[] = [
  { id: '1', name: 'Home', line1: '123 Main St', city: 'Sydney', zip: '2000', isDefault: true },
];

export default function AddressesScreen() {
  const [addresses, setAddresses] = useState<Address[]>(DEMO_ADDRESSES);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [form, setForm] = useState({ name: '', line1: '', city: '', zip: '' });

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', line1: '', city: '', zip: '' });
    setModalVisible(true);
  };

  const openEdit = (addr: Address) => {
    setEditing(addr);
    setForm({ name: addr.name, line1: addr.line1, city: addr.city, zip: addr.zip });
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.line1.trim() || !form.city.trim()) {
      Alert.alert('Missing fields', 'Please fill in all required fields.');
      return;
    }
    if (editing) {
      setAddresses((prev) =>
        prev.map((a) => (a.id === editing.id ? { ...a, ...form } : a))
      );
    } else {
      setAddresses((prev) => [
        ...prev,
        { id: Date.now().toString(), ...form, isDefault: prev.length === 0 },
      ]);
    }
    setModalVisible(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Remove this address?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setAddresses((prev) => prev.filter((a) => a.id !== id)),
      },
    ]);
  };

  const setDefault = (id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Addresses</Text>
        <TouchableOpacity onPress={openAdd}>
          <Text style={styles.addText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={addresses}
        keyExtractor={(a) => a.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.addrName}>{item.name}</Text>
              {item.isDefault && (
                <View style={styles.defaultChip}>
                  <Text style={styles.defaultChipText}>Default</Text>
                </View>
              )}
            </View>
            <Text style={styles.addrLine}>{item.line1}</Text>
            <Text style={styles.addrLine}>{item.city} {item.zip}</Text>
            <View style={styles.cardActions}>
              <TouchableOpacity onPress={() => openEdit(item)}>
                <Text style={styles.actionText}>Edit</Text>
              </TouchableOpacity>
              {!item.isDefault && (
                <TouchableOpacity onPress={() => setDefault(item.id)}>
                  <Text style={styles.actionText}>Set Default</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <Text style={[styles.actionText, { color: Colors.error }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No addresses yet. Add one above.</Text>
        }
      />

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>{editing ? 'Edit Address' : 'New Address'}</Text>
            {(['name', 'line1', 'city', 'zip'] as const).map((field) => (
              <TextInput
                key={field}
                style={styles.input}
                placeholder={field === 'line1' ? 'Street address' : field.charAt(0).toUpperCase() + field.slice(1)}
                placeholderTextColor={Colors.textSecondary}
                value={form[field]}
                onChangeText={(t) => setForm((f) => ({ ...f, [field]: t }))}
              />
            ))}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  addText: { color: Colors.primary, fontSize: FontSize.md, width: 60, textAlign: 'right' },
  list: { padding: Spacing.md, gap: Spacing.sm },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  addrName: { fontSize: FontSize.md, fontWeight: '600', color: Colors.textPrimary },
  defaultChip: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  defaultChipText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: '600' },
  addrLine: { fontSize: FontSize.sm, color: Colors.textSecondary },
  cardActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xs },
  actionText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '500' },
  emptyText: { textAlign: 'center', color: Colors.textSecondary, marginTop: Spacing.xxl },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textPrimary },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  cancelBtn: {
    flex: 1,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelBtnText: { color: Colors.textSecondary, fontWeight: '600' },
  saveBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
