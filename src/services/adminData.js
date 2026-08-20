/**
 * Real Supabase data for the admin app — replaces the mock api.js
 * responses screen by screen.
 *
 * profiles/wallets/rings/platform_admins each FK to auth.users, not to
 * each other, so PostgREST can't embed them in one request; these fetch
 * separately and merge client-side by user_id. Requires the read-all RLS
 * policies from supabase_migration_platform_admins.sql /
 * supabase_migration_admin_events_access.sql to see rows beyond your own.
 */
import { supabase } from './supabaseDatabase';

const EVENT_CATALOG = {
  'ai-workshop': { name: 'AI Workshop' },
  'business-workshop': { name: 'Business Workshop' },
  'producthon': { name: 'Producthon' },
};

const byUserId = (rows) => {
  const map = {};
  for (const row of rows || []) {
    if (!map[row.user_id]) map[row.user_id] = [];
    map[row.user_id].push(row);
  }
  return map;
};

const oneByUserId = (rows) => {
  const map = {};
  for (const row of rows || []) map[row.user_id] = row;
  return map;
};

export async function getDashboardStats() {
  const [profilesRes, ringsRes, walletsRes, txRes] = await Promise.all([
    supabase.from('profiles').select('user_id', { count: 'exact', head: true }),
    supabase.from('rings').select('id, status'),
    supabase.from('wallets').select('balance'),
    supabase.from('transactions').select('id', { count: 'exact', head: true }),
  ]);

  const rings = ringsRes.data || [];
  const ringsActive = rings.filter((r) => r.status === 'active').length;
  const totalBalance = (walletsRes.data || []).reduce((sum, w) => sum + Number(w.balance || 0), 0);

  return {
    totalUsers: profilesRes.count || 0,
    totalRings: rings.length,
    ringsActive,
    ringsOther: rings.length - ringsActive,
    totalWalletBalance: totalBalance,
    totalTransactions: txRes.count || 0,
    errors: [profilesRes.error, ringsRes.error, walletsRes.error, txRes.error].filter(Boolean),
  };
}

export async function getAllUsers() {
  const [profilesRes, walletsRes, ringsRes] = await Promise.all([
    supabase.from('profiles').select('user_id, full_name, email, phone, avatar_url, created_at').order('created_at', { ascending: false }),
    supabase.from('wallets').select('user_id, balance'),
    supabase.from('rings').select('user_id, ring_id, status'),
  ]);

  const walletsByUser = byUserId(walletsRes.data);
  const ringsByUser = byUserId(ringsRes.data);

  const users = (profilesRes.data || []).map((p) => ({
    id: p.user_id,
    name: p.full_name || p.email || 'Unnamed user',
    email: p.email || '—',
    phone: p.phone,
    avatarUrl: p.avatar_url,
    createdAt: p.created_at,
    balance: walletsByUser[p.user_id]?.[0]?.balance ?? 0,
    rings: ringsByUser[p.user_id] || [],
  }));

  return { data: users, error: profilesRes.error || walletsRes.error || ringsRes.error };
}

export async function getUserDetail(userId) {
  const [profileRes, walletRes, ringsRes] = await Promise.all([
    supabase.from('profiles').select('user_id, full_name, email, phone, avatar_url, created_at').eq('user_id', userId).maybeSingle(),
    supabase.from('wallets').select('balance').eq('user_id', userId).maybeSingle(),
    supabase.from('rings').select('id, ring_id, status, last_sync, created_at').eq('user_id', userId),
  ]);

  const p = profileRes.data;
  if (!p) return { data: null, error: profileRes.error || new Error('User not found') };

  return {
    data: {
      id: p.user_id,
      name: p.full_name || p.email || 'Unnamed user',
      email: p.email || '—',
      phone: p.phone,
      avatarUrl: p.avatar_url,
      createdAt: p.created_at,
      balance: walletRes.data?.balance ?? 0,
      rings: (ringsRes.data || []).map((r) => ({ id: r.id, printedId: r.ring_id, status: r.status, lastSync: r.last_sync })),
    },
    error: profileRes.error || walletRes.error || ringsRes.error,
  };
}

export async function getAllRings() {
  const [ringsRes, profilesRes] = await Promise.all([
    supabase.from('rings').select('id, user_id, ring_id, status, last_sync, created_at').order('created_at', { ascending: false }),
    supabase.from('profiles').select('user_id, full_name, email, avatar_url'),
  ]);

  const profileByUser = {};
  for (const p of profilesRes.data || []) profileByUser[p.user_id] = p;

  const rings = (ringsRes.data || []).map((r) => ({
    id: r.id,
    printedId: r.ring_id,
    status: r.status,
    lastSync: r.last_sync,
    ownerId: r.user_id,
    ownerName: profileByUser[r.user_id]?.full_name || profileByUser[r.user_id]?.email || 'Unknown owner',
    ownerAvatarUrl: profileByUser[r.user_id]?.avatar_url,
  }));

  return { data: rings, error: ringsRes.error || profilesRes.error };
}

export async function getRingDetail(ringId) {
  const { data: ring, error: ringError } = await supabase
    .from('rings')
    .select('id, user_id, ring_id, status, last_sync, created_at')
    .eq('id', ringId)
    .maybeSingle();

  if (!ring) return { data: null, error: ringError || new Error('Ring not found') };

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('full_name, email, phone, avatar_url')
    .eq('user_id', ring.user_id)
    .maybeSingle();

  return {
    data: {
      id: ring.id,
      printedId: ring.ring_id,
      status: ring.status,
      lastSync: ring.last_sync,
      createdAt: ring.created_at,
      ownerId: ring.user_id,
      ownerName: profile?.full_name || profile?.email || 'Unknown owner',
      ownerEmail: profile?.email,
      ownerPhone: profile?.phone,
      ownerAvatarUrl: profile?.avatar_url,
    },
    error: ringError || profileError,
  };
}

export async function getEvents() {
  const { data, error } = await supabase
    .from('event_registrations')
    .select('id, user_id, event_slug, full_name, phone, team_name, created_at')
    .order('created_at', { ascending: false });

  const rows = data || [];
  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('user_id, avatar_url').in('user_id', userIds)
    : { data: [] };
  const avatarByUser = oneByUserId(profiles);

  const rowsWithAvatar = rows.map((r) => ({ ...r, avatarUrl: avatarByUser[r.user_id]?.avatar_url }));

  const events = Object.keys(EVENT_CATALOG).map((slug) => {
    const registrations = rowsWithAvatar.filter((r) => r.event_slug === slug);
    return {
      slug,
      name: EVENT_CATALOG[slug].name,
      registered: registrations.length,
      registrations,
    };
  });

  return { events, totalRegistrations: rows.length, error };
}

// ============================================================
// Platform admins — roster + individual activity report
// ============================================================

export async function getAdmins() {
  const [adminsRes, profilesRes, logsRes] = await Promise.all([
    supabase.from('platform_admins').select('id, user_id, email, full_name, role, is_active, created_at').order('created_at', { ascending: true }),
    supabase.from('profiles').select('user_id, avatar_url'),
    supabase.from('user_logs').select('user_id, created_at'),
  ]);

  const avatarByUser = oneByUserId(profilesRes.data);
  const logsByUser = byUserId(logsRes.data);

  const admins = (adminsRes.data || []).map((a) => {
    const logs = logsByUser[a.user_id] || [];
    const lastActive = logs.reduce((latest, l) => (
      !latest || new Date(l.created_at) > new Date(latest) ? l.created_at : latest
    ), null);

    return {
      id: a.id,
      userId: a.user_id,
      name: a.full_name || a.email,
      email: a.email,
      role: a.role,
      isActive: a.is_active,
      createdAt: a.created_at,
      avatarUrl: avatarByUser[a.user_id]?.avatar_url,
      actionCount: logs.length,
      lastActive,
    };
  });

  return { data: admins, error: adminsRes.error || profilesRes.error || logsRes.error };
}

export async function getAdminActivity(adminUserId, limit = 50) {
  const { data, error } = await supabase
    .from('user_logs')
    .select('id, action, organization_id, details, created_at')
    .eq('user_id', adminUserId)
    .order('created_at', { ascending: false })
    .limit(limit);

  return { data: data || [], error };
}

// All platform activity, across every admin — for the Audit Logs screen.
export async function getAllActivity(limit = 100) {
  const [logsRes, adminsRes, profilesRes] = await Promise.all([
    supabase.from('user_logs').select('id, user_id, action, details, created_at').order('created_at', { ascending: false }).limit(limit),
    supabase.from('platform_admins').select('user_id, full_name, email'),
    supabase.from('profiles').select('user_id, avatar_url'),
  ]);

  const adminByUser = oneByUserId(adminsRes.data);
  const avatarByUser = oneByUserId(profilesRes.data);

  const logs = (logsRes.data || []).map((row) => {
    const admin = adminByUser[row.user_id];
    return {
      id: row.id,
      action: row.action,
      details: row.details?.description || null,
      targetName: row.details?.target_name || null,
      timestamp: row.created_at,
      actorName: admin?.full_name || admin?.email || 'Unknown',
      actorAvatarUrl: avatarByUser[row.user_id]?.avatar_url,
    };
  });

  return { data: logs, error: logsRes.error || adminsRes.error || profilesRes.error };
}

// ============================================================
// Producthon — workshop slots/points, reader assignment,
// world chat moderation, shop catalog
// ============================================================

export async function getWorkshopSlots() {
  // workshop_slots has no FK to payment_devices, so this can't be embedded
  // in one PostgREST select — same three-way separate-fetch-and-merge idiom
  // as getAllRings (rings + profiles).
  const [slotsRes, assignRes, devicesRes] = await Promise.all([
    supabase.from('workshop_slots').select('id, event_slug, slot_number, points, label').order('slot_number', { ascending: true }),
    supabase.from('reader_workshop_assignment').select('id, workshop_slot_id, reader_id, assigned_by, updated_at'),
    supabase.from('payment_devices').select('id, label, mac_address'),
  ]);

  const deviceById = {};
  for (const d of devicesRes.data || []) deviceById[d.id] = d;

  const assignmentBySlot = {};
  for (const a of assignRes.data || []) assignmentBySlot[a.workshop_slot_id] = a;

  const slots = (slotsRes.data || []).map((s) => {
    const assignment = assignmentBySlot[s.id];
    const device = assignment ? deviceById[assignment.reader_id] : null;
    return {
      id: s.id,
      eventSlug: s.event_slug,
      slotNumber: s.slot_number,
      points: s.points,
      label: s.label,
      assignment: assignment
        ? {
            id: assignment.id,
            readerId: assignment.reader_id,
            assignedBy: assignment.assigned_by,
            updatedAt: assignment.updated_at,
            readerLabel: device?.label || null,
            readerMac: device?.mac_address || null,
          }
        : null,
    };
  });

  return { data: slots, error: slotsRes.error || assignRes.error || devicesRes.error };
}

export async function updateWorkshopSlotPoints(slotId, points) {
  const { data, error } = await supabase
    .from('workshop_slots')
    .update({ points })
    .eq('id', slotId)
    .select()
    .maybeSingle();

  return { data, error };
}

// payment_devices' organization scoping doesn't have a clean "current admin's
// organization" concept in this app yet (useRegionScope.js/useAdminRole.js
// scope by region, not organization_id) — platform admins already see
// everything unscoped elsewhere in this file, so when organizationId isn't
// passed this simply returns every reader. Pass organizationId to narrow it
// once that concept exists.
export async function getOrgReaders(organizationId) {
  let query = supabase.from('payment_devices').select('id, label, mac_address, location, organization_id, reader_type');
  if (organizationId) query = query.eq('organization_id', organizationId);
  const { data, error } = await query.order('label', { ascending: true });

  return { data: data || [], error };
}

export async function assignReaderToSlot(workshopSlotId, readerId, adminUserId) {
  const { data, error } = await supabase
    .from('reader_workshop_assignment')
    .upsert(
      {
        workshop_slot_id: workshopSlotId,
        reader_id: readerId,
        assigned_by: adminUserId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'workshop_slot_id' }
    )
    .select()
    .maybeSingle();

  return { data, error };
}

export async function unassignReaderFromSlot(workshopSlotId) {
  const { error } = await supabase
    .from('reader_workshop_assignment')
    .delete()
    .eq('workshop_slot_id', workshopSlotId);

  return { data: null, error };
}

export async function getProducthonConfig() {
  const { data, error } = await supabase
    .from('producthon_config')
    .select('id, chat_enabled, producthon_start_at, workshop_end_at, referral_points')
    .eq('id', true)
    .maybeSingle();

  return { data, error };
}

export async function updateChatEnabled(enabled) {
  const { data, error } = await supabase
    .from('producthon_config')
    .update({ chat_enabled: enabled })
    .eq('id', true)
    .select()
    .maybeSingle();

  return { data, error };
}

// The kill switch for the whole Producthon feature set (customer app's Home/
// Events entry points and ProducthonHome's own re-check both read this) —
// separate from chat_enabled, which only gates world chat within Producthon.
export async function updateProducthonFeaturesEnabled(enabled) {
  const { data, error } = await supabase
    .from('producthon_config')
    .update({ features_enabled: enabled })
    .eq('id', true)
    .select()
    .maybeSingle();

  return { data, error };
}

export async function getWorldChatMessages(limit = 100) {
  // Moderation view: includes hidden messages, unlike the customer-facing feed.
  const { data, error } = await supabase
    .from('world_chat_messages')
    .select('id, user_id, body, is_hidden, hidden_by, hidden_at, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);

  const rows = data || [];
  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds)
    : { data: [] };
  const nameByUser = oneByUserId(profiles);

  const messages = rows.map((r) => ({
    ...r,
    senderName: nameByUser[r.user_id]?.full_name || 'Unknown user',
  }));

  return { data: messages, error };
}

export async function hideWorldChatMessage(messageId, adminUserId) {
  const { data, error } = await supabase
    .from('world_chat_messages')
    .update({ is_hidden: true, hidden_by: adminUserId, hidden_at: new Date().toISOString() })
    .eq('id', messageId)
    .select()
    .maybeSingle();

  return { data, error };
}

export async function muteWorldChatUser(userId, adminUserId, reason, expiresAt = null) {
  const { data, error } = await supabase
    .from('world_chat_muted_users')
    .upsert(
      {
        user_id: userId,
        muted_by: adminUserId,
        reason,
        muted_at: new Date().toISOString(),
        expires_at: expiresAt,
      },
      { onConflict: 'user_id' }
    )
    .select()
    .maybeSingle();

  return { data, error };
}

export async function unmuteWorldChatUser(userId) {
  const { error } = await supabase
    .from('world_chat_muted_users')
    .delete()
    .eq('user_id', userId);

  return { data: null, error };
}

export async function getMutedUsers() {
  const { data, error } = await supabase
    .from('world_chat_muted_users')
    .select('user_id, muted_by, reason, muted_at, expires_at')
    .order('muted_at', { ascending: false });

  const rows = data || [];
  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('user_id, full_name, email').in('user_id', userIds)
    : { data: [] };
  const profileByUser = oneByUserId(profiles);

  const muted = rows.map((r) => ({
    ...r,
    name: profileByUser[r.user_id]?.full_name || profileByUser[r.user_id]?.email || 'Unknown user',
  }));

  return { data: muted, error };
}

export async function getShopItems() {
  const { data, error } = await supabase
    .from('producthon_shop_items')
    .select('id, name, description, point_cost, is_active, created_at, updated_at')
    .order('created_at', { ascending: false });

  return { data: data || [], error };
}

export async function upsertShopItem(item) {
  const payload = {
    name: item.name,
    description: item.description,
    point_cost: item.point_cost,
    ...(item.is_active !== undefined ? { is_active: item.is_active } : {}),
  };

  if (item.id) {
    const { data, error } = await supabase
      .from('producthon_shop_items')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', item.id)
      .select()
      .maybeSingle();
    return { data, error };
  }

  const { data, error } = await supabase
    .from('producthon_shop_items')
    .insert([payload])
    .select()
    .maybeSingle();

  return { data, error };
}

// Soft-delete, matching this project's non-destructive moderation style —
// deactivated items stay in the table, just hidden from the active catalog.
export async function deleteShopItem(id) {
  const { data, error } = await supabase
    .from('producthon_shop_items')
    .update({ is_active: false })
    .eq('id', id)
    .select()
    .maybeSingle();

  return { data, error };
}

// ─────────────────────────────────────────────────────
// Places + access readers (supabase_migration_access_readers.sql,
// supabase_migration_places.sql). Distinct from payment_devices/
// getOrgReaders above — access_readers are door/access-control hardware,
// not payment terminals. Every write goes through the RPCs (not a raw
// table .update()) so places' organization_id/is_active can't be edited
// outside the super_admin check + user_logs audit trail those functions
// give — mirrors this file's own updateWorkshopSlotPoints-vs-assignReaderToSlot
// split, but places has no raw-write RLS policy at all, so a raw .update()
// here would 403 rather than silently work.
// ─────────────────────────────────────────────────────

export async function getOrganizations() {
  const { data, error } = await supabase
    .from('organizations')
    .select('id, name')
    .order('name', { ascending: true });

  return { data: data || [], error };
}

export async function getPlaces() {
  const [placesRes, orgsRes] = await Promise.all([
    supabase.from('places').select('id, organization_id, name, lat, lng, address, is_active, created_at').eq('is_active', true).order('name', { ascending: true }),
    supabase.from('organizations').select('id, name'),
  ]);

  const orgNameById = {};
  for (const o of orgsRes.data || []) orgNameById[o.id] = o.name;

  const places = (placesRes.data || []).map((p) => ({
    ...p,
    organizationName: orgNameById[p.organization_id] || 'Unknown org',
  }));

  return { data: places, error: placesRes.error || orgsRes.error };
}

export async function getPlaceDetail(placeId) {
  const [placeRes, readersRes, tapsRes] = await Promise.all([
    supabase.from('places').select('*').eq('id', placeId).maybeSingle(),
    supabase.from('access_readers').select('id, label, mac_address').eq('place_id', placeId).order('label', { ascending: true }),
    // Place logs: taps snapshotted with this place_id, most recent first —
    // stays accurate even if a reader was later moved elsewhere (see
    // supabase_migration_places.sql §3).
    supabase.from('tap_logs').select('id, user_id, nfc_uid, reader_id, tapped_at').eq('place_id', placeId).order('tapped_at', { ascending: false }).limit(50),
  ]);

  const taps = tapsRes.data || [];
  const userIds = [...new Set(taps.map((t) => t.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds)
    : { data: [] };
  const nameByUser = oneByUserId(profiles);
  const recentTaps = taps.map((t) => ({ ...t, userName: nameByUser[t.user_id]?.full_name || null }));

  return {
    data: placeRes.data,
    assignedReaders: readersRes.data || [],
    recentTaps,
    error: placeRes.error || readersRes.error || tapsRes.error,
  };
}

export async function createPlace({ organizationId, name, lat, lng, address }) {
  const { data, error } = await supabase.rpc('create_place', {
    p_organization_id: organizationId,
    p_name: name,
    p_lat: lat,
    p_lng: lng,
    p_address: address,
  });

  return { data, error };
}

export async function updatePlace(placeId, { name, lat, lng, address }) {
  const { data, error } = await supabase.rpc('update_place', {
    p_place_id: placeId,
    p_name: name,
    p_lat: lat,
    p_lng: lng,
    p_address: address,
  });

  return { data, error };
}

export async function removePlace(placeId) {
  const { data, error } = await supabase.rpc('remove_place', { p_place_id: placeId });
  return { data, error };
}

export async function getAccessReaders() {
  const [readersRes, placesRes] = await Promise.all([
    supabase.from('access_readers').select('id, label, mac_address, organization_id, place_id, last_seen_at').order('label', { ascending: true }),
    supabase.from('places').select('id, name'),
  ]);

  const placeNameById = {};
  for (const p of placesRes.data || []) placeNameById[p.id] = p.name;

  const readers = (readersRes.data || []).map((r) => ({
    ...r,
    placeName: r.place_id ? placeNameById[r.place_id] || 'Unknown place' : null,
  }));

  return { data: readers, error: readersRes.error || placesRes.error };
}

export async function getAccessReaderDetail(readerId) {
  const [readerRes, tapsRes] = await Promise.all([
    supabase.from('access_readers').select('*').eq('id', readerId).maybeSingle(),
    supabase.from('tap_logs').select('id, user_id, nfc_uid, tapped_at').eq('reader_id', readerId).order('tapped_at', { ascending: false }).limit(50),
  ]);

  let place = null;
  if (readerRes.data?.place_id) {
    const { data } = await supabase.from('places').select('id, name').eq('id', readerRes.data.place_id).maybeSingle();
    place = data || null;
  }

  const taps = tapsRes.data || [];
  const userIds = [...new Set(taps.map((t) => t.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds)
    : { data: [] };
  const nameByUser = oneByUserId(profiles);
  const recentTaps = taps.map((t) => ({ ...t, userName: nameByUser[t.user_id]?.full_name || null }));

  return { data: readerRes.data, place, recentTaps, error: readerRes.error || tapsRes.error };
}

// Covers both "assign an unassigned reader" and "shift/switch an already-
// assigned reader to a different place" — same RPC either way (see
// supabase_migration_places.sql).
export async function assignReaderToPlace(readerId, placeId) {
  const { data, error } = await supabase.rpc('assign_reader_to_place', {
    p_reader_id: readerId,
    p_place_id: placeId,
  });

  return { data, error };
}

export async function unassignReaderFromPlace(readerId) {
  const { data, error } = await supabase.rpc('unassign_reader_from_place', { p_reader_id: readerId });
  return { data, error };
}

// Direct table write, not an RPC — access_readers already has a
// super_admin-only RLS update policy (access_readers_update_all_if_super_admin,
// supabase_migration_access_readers.sql), so this is covered the same way
// updateWorkshopSlotPoints above is: RLS is the real gate, no extra
// SECURITY DEFINER function needed for a single plain-text column.
export async function updateReaderLabel(readerId, label) {
  const { data, error } = await supabase
    .from('access_readers')
    .update({ label: label || null, updated_at: new Date().toISOString() })
    .eq('id', readerId)
    .select()
    .maybeSingle();

  return { data, error };
}

// ─────────────────────────────────────────────────────
// Reader time-slot attendance (supabase_migration_reader_attendance.sql).
// Crediting itself happens entirely via a DB trigger on tap_logs — nothing
// here writes to reader_attendance directly, it's read-only from the app.
// ─────────────────────────────────────────────────────

export async function getReaderTimeSlots(readerId) {
  const { data, error } = await supabase
    .from('reader_time_slots')
    .select('id, reader_id, label, start_at, end_at, created_at')
    .eq('reader_id', readerId)
    .order('start_at', { ascending: true });

  if (error) return { data: [], error };

  // One extra query per slot for its credited count — reader_time_slots
  // has no FK to reader_attendance to embed, and this list is small
  // (a reader's own slots), so N+1 here is a non-issue.
  const withCounts = await Promise.all(
    (data || []).map(async (slot) => {
      const { count } = await supabase
        .from('reader_attendance')
        .select('id', { count: 'exact', head: true })
        .eq('slot_id', slot.id);
      return { ...slot, attendanceCount: count || 0 };
    })
  );

  return { data: withCounts, error: null };
}

export async function createReaderTimeSlot(readerId, { startAt, endAt, label }) {
  const { data, error } = await supabase.rpc('create_reader_time_slot', {
    p_reader_id: readerId,
    p_start_at: startAt,
    p_end_at: endAt,
    p_label: label || null,
  });

  return { data, error };
}

export async function removeReaderTimeSlot(slotId) {
  const { error } = await supabase.rpc('remove_reader_time_slot', { p_slot_id: slotId });
  return { error };
}

// Every time slot across every reader, for the dedicated Attendance view —
// getReaderTimeSlots above is scoped to one reader's own detail screen.
// Batches the attendance count in one query instead of one-per-slot.
export async function getAllTimeSlots() {
  const [slotsRes, readersRes, placesRes, attendanceRes] = await Promise.all([
    supabase.from('reader_time_slots').select('id, reader_id, label, start_at, end_at, created_at').order('start_at', { ascending: true }),
    supabase.from('access_readers').select('id, label, mac_address, place_id'),
    supabase.from('places').select('id, name'),
    supabase.from('reader_attendance').select('slot_id'),
  ]);

  const error = slotsRes.error || readersRes.error || placesRes.error || attendanceRes.error;
  if (error) return { data: [], error };

  const readerById = {};
  for (const r of readersRes.data || []) readerById[r.id] = r;
  const placeNameById = {};
  for (const p of placesRes.data || []) placeNameById[p.id] = p.name;
  const countBySlot = {};
  for (const a of attendanceRes.data || []) countBySlot[a.slot_id] = (countBySlot[a.slot_id] || 0) + 1;

  const slots = (slotsRes.data || []).map((s) => {
    const reader = readerById[s.reader_id];
    return {
      ...s,
      readerLabel: reader?.label || reader?.mac_address || 'Unknown reader',
      placeName: reader?.place_id ? placeNameById[reader.place_id] || null : null,
      attendanceCount: countBySlot[s.id] || 0,
    };
  });

  return { data: slots, error: null };
}

export async function getSlotAttendance(slotId) {
  const { data, error } = await supabase
    .from('reader_attendance')
    .select('id, user_id, credited_at')
    .eq('slot_id', slotId)
    .order('credited_at', { ascending: false });

  if (error) return { data: [], error };

  const rows = data || [];
  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds)
    : { data: [] };
  const nameByUser = oneByUserId(profiles);

  return { data: rows.map((r) => ({ ...r, userName: nameByUser[r.user_id]?.full_name || null })), error: null };
}
