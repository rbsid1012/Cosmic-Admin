import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader, Badge } from '../components/Badge';
import { TextField } from '../components/TextField';
import { Button } from '../components/Button';
import { theme } from '../theme/colors';
import { getShopItems, upsertShopItem, deleteShopItem } from '../services/adminData';

const emptyForm = { id: null, name: '', description: '', point_cost: '' };

export default function ShopCatalogScreen() {
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [formVisible, setFormVisible] = React.useState(false);
  const [form, setForm] = React.useState(emptyForm);
  const [formError, setFormError] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [busyId, setBusyId] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await getShopItems();
    setItems(data || []);
    setLoadError(error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const openAddForm = () => {
    setForm(emptyForm);
    setFormError('');
    setFormVisible(true);
  };

  const openEditForm = (item) => {
    setForm({
      id: item.id,
      name: item.name || '',
      description: item.description || '',
      point_cost: String(item.point_cost ?? ''),
    });
    setFormError('');
    setFormVisible(true);
  };

  const closeForm = () => {
    setFormVisible(false);
    setForm(emptyForm);
    setFormError('');
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setFormError('Name is required');
      return;
    }
    const pointCost = parseInt(form.point_cost, 10);
    if (Number.isNaN(pointCost) || pointCost < 0) {
      setFormError('Point cost must be a non-negative number');
      return;
    }

    setSaving(true);
    setFormError('');
    const { error } = await upsertShopItem({
      id: form.id || undefined,
      name: form.name.trim(),
      description: form.description.trim(),
      point_cost: pointCost,
      ...(form.id ? {} : { is_active: true }),
    });
    setSaving(false);

    if (error) {
      setFormError(error.message);
      return;
    }
    closeForm();
    load();
  };

  const handleDeactivate = async (id) => {
    setBusyId(id);
    const { error } = await deleteShopItem(id);
    setBusyId(null);
    if (error) {
      setLoadError(error.message);
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, is_active: false } : i)));
  };

  if (loading) {
    return (
      <ScreenWrapper>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <SectionHeader title="Shop Catalog" subtitle={`${items.length} items`} />
        </View>
      </View>

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      {!formVisible ? (
        <Button title="Add Item" onPress={openAddForm} variant="primary" style={{ marginBottom: theme.spacing.lg }} />
      ) : (
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>{form.id ? 'Edit Item' : 'New Item'}</Text>
          <TextField
            label="Name"
            placeholder="Item name"
            value={form.name}
            onChangeText={(v) => setForm((prev) => ({ ...prev, name: v }))}
          />
          <TextField
            label="Description"
            placeholder="Item description"
            value={form.description}
            onChangeText={(v) => setForm((prev) => ({ ...prev, description: v }))}
            multiline
            numberOfLines={3}
          />
          <TextField
            label="Point Cost"
            placeholder="0"
            value={form.point_cost}
            onChangeText={(v) => setForm((prev) => ({ ...prev, point_cost: v.replace(/[^0-9]/g, '') }))}
            keyboardType="number-pad"
          />
          {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
          <View style={styles.formButtonRow}>
            <Button title="Cancel" onPress={closeForm} variant="secondary" style={{ flex: 1 }} disabled={saving} />
            <Button title={saving ? 'Saving…' : 'Save'} onPress={handleSave} variant="primary" style={{ flex: 1 }} disabled={saving} />
          </View>
        </Card>
      )}

      {items.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No shop items yet.</Text>
        </Card>
      ) : (
        items.map((item) => (
          <Card key={item.id} style={styles.itemCard}>
            <View style={styles.itemHeaderRow}>
              <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
              <Badge
                text={item.is_active ? 'Active' : 'Inactive'}
                color={item.is_active ? theme.colors.success : theme.colors.textTertiary}
              />
            </View>
            {!!item.description && <Text style={styles.itemDescription}>{item.description}</Text>}
            <Text style={styles.itemPoints}>{item.point_cost} pts</Text>
            <View style={styles.itemActions}>
              <Button
                title="Edit"
                onPress={() => openEditForm(item)}
                variant="secondary"
                size="sm"
                style={{ marginRight: theme.spacing.sm }}
              />
              {item.is_active && (
                <Button
                  title="Deactivate"
                  onPress={() => handleDeactivate(item.id)}
                  variant="danger"
                  size="sm"
                  loading={busyId === item.id}
                />
              )}
            </View>
          </Card>
        ))
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: theme.spacing.xxxl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.md,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
  formCard: {
    marginBottom: theme.spacing.lg,
  },
  formTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    marginBottom: theme.spacing.md,
  },
  formButtonRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  itemCard: {},
  itemHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  itemName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  itemDescription: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.sm,
  },
  itemPoints: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
    marginBottom: theme.spacing.md,
  },
  itemActions: {
    flexDirection: 'row',
  },
});
