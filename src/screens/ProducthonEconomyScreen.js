import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Badge, SectionHeader } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { getSkillPointsOverview, getSkillPointsLedger } from '../services/adminData';

const SOURCE_LABEL = {
  workshop_attendance: 'Workshop Attendance',
  referral: 'Referral',
  shop_purchase: 'Shop Purchase',
  admin_adjustment: 'Admin Adjustment',
};

// "Which skill points are allotted to whom, and the transactional
// process" — read-only, super_admin only. Tapping a user expands their
// recent ledger in place rather than pushing a new screen, since this is
// pure reporting with no actions to take.
function AccountRow({ account }) {
  const [expanded, setExpanded] = React.useState(false);
  const [ledger, setLedger] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  const toggle = async () => {
    if (expanded) { setExpanded(false); return; }
    setExpanded(true);
    if (ledger) return;
    setLoading(true);
    const { data } = await getSkillPointsLedger(account.userId);
    setLedger(data);
    setLoading(false);
  };

  return (
    <Card pressable onPress={toggle}>
      <View style={styles.accountRow}>
        <AvatarInitials name={account.name} imageUrl={account.avatarUrl} size="md" />
        <View style={styles.accountInfo}>
          <Text style={styles.accountName}>{account.name}</Text>
          <Text style={styles.accountEmail}>{account.email}</Text>
        </View>
        <Text style={styles.balance}>{account.balance} pts</Text>
      </View>

      {expanded && (
        <View style={styles.ledger}>
          {loading ? (
            <ActivityIndicator color={theme.colors.primary} style={{ marginTop: theme.spacing.md }} />
          ) : ledger?.length === 0 ? (
            <Text style={styles.emptyLedger}>No transactions yet.</Text>
          ) : (
            (ledger || []).map((t) => (
              <View key={t.id} style={styles.ledgerRow}>
                <View style={{ flex: 1 }}>
                  <Badge text={SOURCE_LABEL[t.source] || t.source} color={theme.colors.textSecondary} />
                  {t.reason ? <Text style={styles.ledgerReason}>{t.reason}</Text> : null}
                  <Text style={styles.ledgerTime}>{new Date(t.created_at).toLocaleString()}</Text>
                </View>
                <Text style={[styles.ledgerAmount, { color: t.amount >= 0 ? theme.colors.success : theme.colors.error }]}>
                  {t.amount >= 0 ? '+' : ''}{t.amount}
                </Text>
              </View>
            ))
          )}
        </View>
      )}
    </Card>
  );
}

export default function ProducthonEconomyScreen() {
  const [accounts, setAccounts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await getSkillPointsOverview();
    setAccounts(data);
    setLoadError(error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  return (
    <ScreenWrapper>
      <SectionHeader title="Producthon Economy" subtitle="Skill points — who has what, and why" />

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load: {loadError}</Text>
        </Card>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      ) : accounts.length === 0 ? (
        <Card>
          <Text style={styles.emptyLedger}>No skill points accounts yet.</Text>
        </Card>
      ) : (
        accounts.map((a) => <AccountRow key={a.userId} account={a} />)
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  accountName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  accountEmail: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  balance: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '800',
  },
  ledger: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  ledgerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  ledgerReason: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 4,
  },
  ledgerTime: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  ledgerAmount: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '800',
  },
  emptyLedger: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
});
