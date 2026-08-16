import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { format, parseISO } from 'date-fns';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import SegmentedToggle from '../components/SegmentedToggle';
import { theme } from '../theme/colors';
import { getEvents } from '../services/adminData';

const PRODUCTHON_LINKS = [
  { key: 'WorkshopSlots', title: 'Workshop Slots & Points', subtitle: 'Points and reader assignment', icon: 'hardware-chip-outline' },
  { key: 'ProducthonSettings', title: 'Producthon Settings', subtitle: 'World chat toggle & schedule', icon: 'settings-outline' },
  { key: 'ChatModeration', title: 'Chat Moderation', subtitle: 'Hide messages, mute users', icon: 'chatbubbles-outline' },
  { key: 'ShopCatalog', title: 'Shop Catalog', subtitle: 'Manage redeemable items', icon: 'pricetags-outline' },
  { key: 'WorkshopCodes', title: 'Workshop Codes', subtitle: 'Issue skill-point redemption codes', icon: 'ticket-outline' },
];

const PLATFORM_LINKS = [
  { key: 'SendNotification', title: 'Send Notification', subtitle: 'Broadcast to every user', icon: 'megaphone-outline' },
  { key: 'Complaints', title: 'Complaints', subtitle: 'Review and resolve reports', icon: 'alert-circle-outline' },
];

const LinksGrid = ({ navigation, title, subtitle, links }) => (
  <View style={styles.linksSection}>
    <SectionHeader title={title} subtitle={subtitle} />
    <View style={styles.linksGrid}>
      {links.map((link) => (
        <TouchableOpacity key={link.key} onPress={() => navigation.navigate(link.key)} style={styles.linkCardWrap}>
          <Card style={styles.linkCard}>
            <View style={styles.linkIconWrap}>
              <Ionicons name={link.icon} size={20} color={theme.colors.primary} />
            </View>
            <Text style={styles.linkTitle} numberOfLines={1}>{link.title}</Text>
            <Text style={styles.linkSubtitle} numberOfLines={2}>{link.subtitle}</Text>
          </Card>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

const RegistrationsBar = ({ events }) => {
  const max = events.reduce((m, e) => Math.max(m, e.registered), 0) || 1;
  return (
    <View style={styles.barChart}>
      {events.map((e) => (
        <View key={e.slug} style={styles.barRow}>
          <Text style={styles.barLabel} numberOfLines={1}>{e.name}</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${(e.registered / max) * 100}%` }]} />
          </View>
          <Text style={styles.barValue}>{e.registered}</Text>
        </View>
      ))}
    </View>
  );
};

export default function EventsScreen({ navigation }) {
  const [events, setEvents] = React.useState([]);
  const [totalRegistrations, setTotalRegistrations] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [filterSlug, setFilterSlug] = React.useState('all');

  const load = React.useCallback(async () => {
    setLoading(true);
    const result = await getEvents();
    setEvents(result.events);
    setTotalRegistrations(result.totalRegistrations);
    setLoadError(result.error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const filterOptions = React.useMemo(
    () => [{ label: 'All', value: 'all' }, ...events.map((e) => ({ label: e.name, value: e.slug }))],
    [events]
  );

  const registrationsToShow = React.useMemo(() => {
    const source = filterSlug === 'all' ? events.flatMap((e) => e.registrations) : (events.find((e) => e.slug === filterSlug)?.registrations || []);
    return [...source].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [events, filterSlug]);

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
      <SectionHeader title="Events" subtitle="Real registrations from event_registrations" />

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      <LinksGrid navigation={navigation} title="Producthon Admin" subtitle="Workshops, chat, and shop management" links={PRODUCTHON_LINKS} />
      <LinksGrid navigation={navigation} title="Platform Admin" subtitle="Notifications and complaint handling" links={PLATFORM_LINKS} />

      <View style={styles.statsGrid}>
        <Card hero style={styles.statCard}>
          <Text style={[styles.statLabel, styles.statLabelHero]}>Total Registrations</Text>
          <Text style={[styles.statValue, styles.statValueHero]}>{totalRegistrations}</Text>
          <Text style={[styles.statMeta, styles.statMetaHero]}>Across {events.length} events</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Top Event</Text>
          <Text style={styles.statValue} numberOfLines={1}>
            {[...events].sort((a, b) => b.registered - a.registered)[0]?.name || '—'}
          </Text>
          <Text style={styles.statMeta}>
            {[...events].sort((a, b) => b.registered - a.registered)[0]?.registered || 0} signed up
          </Text>
        </Card>
      </View>

      <SectionHeader title="Registrations by Event" />
      <Card style={styles.chartCard}>
        <RegistrationsBar events={events} />
      </Card>

      <View style={styles.listHeaderRow}>
        <View style={styles.listHeaderTitle}>
          <SectionHeader title="Registrants" subtitle={`${registrationsToShow.length} shown`} />
        </View>
      </View>
      <SegmentedToggle options={filterOptions} value={filterSlug} onChange={setFilterSlug} style={styles.filterToggle} />

      {registrationsToShow.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No registrants yet.</Text>
        </Card>
      ) : (
        registrationsToShow.map((reg) => (
          <Card key={reg.id} style={styles.eventCard}>
            <View style={styles.eventRow}>
              <AvatarInitials name={reg.full_name || 'Unknown'} imageUrl={reg.avatarUrl} size="md" />
              <View style={styles.eventInfo}>
                <Text style={styles.eventName} numberOfLines={1}>{reg.full_name || 'Unknown'}</Text>
                <Text style={styles.eventMeta}>
                  {reg.phone || 'No phone'}{reg.team_name ? ` · Team ${reg.team_name}` : ''}
                </Text>
              </View>
              <Text style={styles.regDate}>
                {reg.created_at ? format(parseISO(reg.created_at), 'MMM d') : ''}
              </Text>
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
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
  },
  linksSection: {
    marginBottom: theme.spacing.md,
  },
  linksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  linkCardWrap: {
    width: '47%',
  },
  linkCard: {
    marginBottom: 0,
  },
  linkIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.surfaceTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.sm,
  },
  linkTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
    marginBottom: 2,
  },
  linkSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  listHeaderTitle: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  filterToggle: {
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'flex-start',
  },
  statLabel: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  statValue: {
    fontSize: theme.fonts.sizes.xxxl,
    fontWeight: '900',
    letterSpacing: -0.5,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  statMeta: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
  },
  statLabelHero: { color: 'rgba(255,255,255,0.85)' },
  statValueHero: { color: '#fff' },
  statMetaHero: { color: 'rgba(255,255,255,0.65)' },
  chartCard: {
    paddingVertical: theme.spacing.lg,
  },
  barChart: {
    gap: theme.spacing.md,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  barLabel: {
    color: theme.colors.textSecondary,
    width: 120,
    fontSize: theme.fonts.sizes.xs,
  },
  barTrack: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.surfacePrimary,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  barFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 6,
  },
  barValue: {
    color: theme.colors.textPrimary,
    width: 30,
    textAlign: 'right',
    fontSize: theme.fonts.sizes.xs,
  },
  eventCard: {},
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
    marginRight: theme.spacing.sm,
  },
  eventName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  eventMeta: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  regDate: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
  },
});
