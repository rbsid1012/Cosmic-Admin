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
// organization" concept in this app — readers are scoped by domain
// membership via admin_can_view_user() at the RLS layer instead (see
// supabase_migration_admin_hierarchy.sql), not by a client-side org filter.
// When organizationId isn't passed this simply returns every reader the
// caller's role/domain is allowed to see. Pass organizationId to narrow it
// further.
export async function getOrgReaders(organizationId) {
  // lat/lng/radius_m/last_seen_at were silently omitted here before —
  // needed the payment_devices_select_all_if_admin RLS policy
  // (supabase_migration_readers_admin.sql) to see any rows at all as an
  // admin in the first place, which didn't exist until that migration.
  let query = supabase.from('payment_devices').select(
    'id, label, mac_address, location, organization_id, reader_type, lat, lng, radius_m, last_seen_at'
  );
  if (organizationId) query = query.eq('organization_id', organizationId);
  const { data, error } = await query.order('label', { ascending: true });

  return { data: data || [], error };
}

export async function getReaderDetail(readerId) {
  const [readerRes, tapsRes] = await Promise.all([
    supabase.from('payment_devices').select('*').eq('id', readerId).maybeSingle(),
    supabase.from('tap_logs').select('id, user_id, nfc_uid, tapped_at').eq('reader_id', readerId).order('tapped_at', { ascending: false }).limit(20),
  ]);

  return { data: readerRes.data, recentTaps: tapsRes.data || [], error: readerRes.error };
}

export async function updateReaderGeofence(readerId, { lat, lng, radiusM, label, location }) {
  const { data, error } = await supabase.rpc('update_reader_geofence', {
    reader_id: readerId,
    lat: lat ?? null,
    lng: lng ?? null,
    radius_m: radiusM ?? null,
    label: label ?? null,
    location: location ?? null,
  });

  return { data, error };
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

// =========================
// Admin hierarchy: appoint admins, domains
// (supabase_migration_admin_hierarchy.sql / supabase_migration_admin_appoint.sql)
// =========================

// Find an existing account by email, to promote to an admin role. Appoint
// flows never create new logins — the anon-key client can't do that.
export async function searchProfileByEmail(email) {
  const trimmed = (email || '').trim();
  if (!trimmed) return { data: null, error: null };

  const { data, error } = await supabase
    .from('profiles')
    .select('user_id, full_name, email')
    .ilike('email', trimmed)
    .maybeSingle();

  return { data, error };
}

// The RPC re-validates the caller's role server-side (never trust the
// client-side canAssignRole check alone) — see appoint_admin() in
// supabase_migration_admin_appoint.sql.
export async function appointAdmin(targetUserId, newRole, targetDomainId = null) {
  const { data, error } = await supabase.rpc('appoint_admin', {
    target_user_id: targetUserId,
    new_role: newRole,
    target_domain_id: targetDomainId,
  });

  return { data, error };
}

export async function getDomains() {
  const { data, error } = await supabase
    .from('admin_domains')
    .select('id, name, description, created_at')
    .order('created_at', { ascending: true });

  return { data: data || [], error };
}

export async function createDomain(name, description) {
  const { data, error } = await supabase.rpc('create_admin_domain', { name, description });
  return { data, error };
}

export async function getDomainMembers(domainId) {
  const [membersRes, profilesRes] = await Promise.all([
    supabase.from('admin_domain_members').select('user_id, added_at').eq('domain_id', domainId),
    supabase.from('profiles').select('user_id, full_name, email, avatar_url'),
  ]);

  const profileByUser = oneByUserId(profilesRes.data);
  const members = (membersRes.data || []).map((m) => ({
    userId: m.user_id,
    addedAt: m.added_at,
    name: profileByUser[m.user_id]?.full_name || profileByUser[m.user_id]?.email || 'Unknown',
    email: profileByUser[m.user_id]?.email,
    avatarUrl: profileByUser[m.user_id]?.avatar_url,
  }));

  return { data: members, error: membersRes.error || profilesRes.error };
}

export async function addDomainMember(domainId, userId) {
  const { error } = await supabase.rpc('add_domain_member', { domain_id: domainId, target_user_id: userId });
  return { error };
}

export async function removeDomainMember(domainId, userId) {
  const { error } = await supabase.rpc('remove_domain_member', { domain_id: domainId, target_user_id: userId });
  return { error };
}

// =========================
// Global notifications — admin broadcast banner
// (supabase_migration_global_notifications.sql)
// =========================

// adminUserId comes from the caller (useAuth()'s state.user.authUserId), same
// as every other write in this file (hideWorldChatMessage, muteWorldChatUser,
// assignReaderToSlot, ...) — this file never calls supabase.auth.getUser()
// itself, it trusts the auth context already threaded through the screen.
export async function sendGlobalNotification(title, body, category, adminUserId) {
  const { data, error } = await supabase
    .from('global_notifications')
    .insert([{ title: title?.trim(), body: body?.trim(), category, created_by: adminUserId }])
    .select()
    .maybeSingle();

  return { data, error };
}

// =========================
// Complaints — user-submitted issue reports
// (supabase_migration_complaints.sql)
// =========================

export async function getComplaints({ status, category } = {}) {
  let query = supabase
    .from('complaints')
    .select('id, submitted_by, category, description, status, admin_notes, resolved_by, resolved_at, created_at, updated_at')
    .order('created_at', { ascending: false });

  if (status) query = query.eq('status', status);
  if (category) query = query.eq('category', category);

  const { data, error } = await query;

  const rows = data || [];
  const userIds = [...new Set(rows.map((r) => r.submitted_by))];
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('user_id, full_name, email').in('user_id', userIds)
    : { data: [] };
  const profileByUser = oneByUserId(profiles);

  const complaints = rows.map((r) => ({
    ...r,
    submitterName: profileByUser[r.submitted_by]?.full_name || profileByUser[r.submitted_by]?.email || 'Unknown user',
    submitterEmail: profileByUser[r.submitted_by]?.email,
  }));

  return { data: complaints, error };
}

export async function updateComplaintStatus(complaintId, status, adminNotes, adminUserId) {
  const payload = { status, admin_notes: adminNotes };
  if (status === 'resolved') {
    payload.resolved_by = adminUserId;
    payload.resolved_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from('complaints')
    .update(payload)
    .eq('id', complaintId)
    .select()
    .maybeSingle();

  return { data, error };
}

// =========================
// Workshop redemption codes — admin-issued skill-point codes
// (supabase_migration_workshop_codes.sql)
// =========================

// No ambiguous glyphs (0/O, 1/I) since these get read off a slide and typed
// in by hand.
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRedemptionCode(length = 6) {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

export async function getWorkshopRedemptionCodes() {
  const { data, error } = await supabase
    .from('workshop_redemption_codes')
    .select('id, code, event_slug, points, max_redemptions, redemption_count, is_active, created_by, created_at')
    .order('created_at', { ascending: false });

  return { data: data || [], error };
}

export async function createWorkshopRedemptionCode({ event_slug, points, max_redemptions }, adminUserId) {
  // `code` is unique; retry a couple times with a fresh code on the
  // vanishingly rare collision instead of surfacing a raw DB error.
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await supabase
      .from('workshop_redemption_codes')
      .insert([{
        code: generateRedemptionCode(),
        event_slug: event_slug || null,
        points,
        max_redemptions: max_redemptions ?? null,
        created_by: adminUserId,
      }])
      .select()
      .maybeSingle();

    if (!error || error.code !== '23505') return { data, error };
  }

  return { data: null, error: new Error('Could not generate a unique code — try again') };
}

export async function deactivateWorkshopRedemptionCode(codeId) {
  const { data, error } = await supabase
    .from('workshop_redemption_codes')
    .update({ is_active: false })
    .eq('id', codeId)
    .select()
    .maybeSingle();

  return { data, error };
}

export async function getWorkshopCodeRedemptions(codeId) {
  const { data, error } = await supabase
    .from('workshop_code_redemptions')
    .select('id, user_id, code_id, points_awarded, redeemed_at')
    .eq('code_id', codeId)
    .order('redeemed_at', { ascending: false });

  const rows = data || [];
  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('user_id, full_name, email').in('user_id', userIds)
    : { data: [] };
  const profileByUser = oneByUserId(profiles);

  const redemptions = rows.map((r) => ({
    ...r,
    userName: profileByUser[r.user_id]?.full_name || profileByUser[r.user_id]?.email || 'Unknown user',
  }));

  return { data: redemptions, error };
}

// =========================
// Access blocks / org removal / ring blocking
// (supabase_migration_access_blocks.sql)
// =========================

export async function getUserAccessBlocks(userId) {
  const { data, error } = await supabase
    .from('user_access_blocks')
    .select('id, organization_id, reason, blocked_at, expires_at, unblocked_at')
    .eq('user_id', userId)
    .is('unblocked_at', null)
    .order('blocked_at', { ascending: false });

  return { data: data || [], error };
}

export async function blockUserAccess(targetUserId, { organizationId = null, reason, expiresAt = null } = {}) {
  const { data, error } = await supabase.rpc('block_user_access', {
    target_user_id: targetUserId,
    organization_id: organizationId,
    reason,
    expires_at: expiresAt,
  });
  return { data, error };
}

export async function unblockUserAccess(blockId) {
  const { error } = await supabase.rpc('unblock_user_access', { block_id: blockId });
  return { error };
}

export async function removeOrgMember(targetUserId, organizationId) {
  const { error } = await supabase.rpc('remove_org_member', { target_user_id: targetUserId, organization_id: organizationId });
  return { error };
}

export async function blockRing(ringId, newStatus, reason) {
  const { data, error } = await supabase.rpc('block_ring', { ring_id: ringId, new_status: newStatus, reason });
  return { data, error };
}

// =========================
// Producthon economy — "which skill points are allotted to whom and the
// transactional process" (super admin visibility, Events section)
// =========================

export async function getSkillPointsOverview() {
  const [accountsRes, profilesRes] = await Promise.all([
    supabase.from('skill_points_accounts').select('user_id, balance, updated_at').order('balance', { ascending: false }),
    supabase.from('profiles').select('user_id, full_name, email, avatar_url'),
  ]);

  const profileByUser = oneByUserId(profilesRes.data);
  const accounts = (accountsRes.data || []).map((a) => ({
    userId: a.user_id,
    balance: a.balance,
    updatedAt: a.updated_at,
    name: profileByUser[a.user_id]?.full_name || profileByUser[a.user_id]?.email || 'Unknown user',
    email: profileByUser[a.user_id]?.email,
    avatarUrl: profileByUser[a.user_id]?.avatar_url,
  }));

  return { data: accounts, error: accountsRes.error || profilesRes.error };
}

export async function getSkillPointsLedger(userId) {
  const { data, error } = await supabase
    .from('skill_points_transactions')
    .select('id, amount, reason, source, ref_id, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100);

  return { data: data || [], error };
}
