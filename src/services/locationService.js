// Location Monitoring Service
// Real-time location tracking and activity monitoring

import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabaseConfig';

// Mock Supabase client initialization
// In production, use: import { createClient } from '@supabase/supabase-js'
// const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

class LocationService {
  constructor() {
    this.subscriptions = {};
    this.locationCache = {};
    this.activityCache = {};
  }

  // ============================================
  // LOCATION OPERATIONS
  // ============================================

  /**
   * Fetch all locations with current stats
   */
  getAllLocations = async () => {
    try {
      // In production:
      // const { data, error } = await supabase
      //   .from('locations')
      //   .select(`
      //     id,
      //     name,
      //     zone,
      //     venue_type,
      //     coordinates,
      //     created_at,
      //     activity_logs (count)
      //   `)
      //   .eq('is_active', true);

      // Mock data for demonstration
      await new Promise(r => setTimeout(r, 300));
      
      return {
        status: 'success',
        data: [
          {
            id: 'loc_001',
            name: 'Main Gate',
            zone: 'Entrance Zone',
            venue_type: 'gate',
            total_users: 42,
            active_users: 18,
            last_activity: new Date(Date.now() - 2 * 60000).toISOString(),
            status: 'active'
          },
          {
            id: 'loc_002',
            name: 'Cafe Ground Floor',
            zone: 'Block A',
            venue_type: 'cafe',
            total_users: 156,
            active_users: 34,
            last_activity: new Date(Date.now() - 1 * 60000).toISOString(),
            status: 'active'
          },
          {
            id: 'loc_003',
            name: 'Admin Office',
            zone: 'Block B',
            venue_type: 'office',
            total_users: 28,
            active_users: 12,
            last_activity: new Date(Date.now() - 15 * 60000).toISOString(),
            status: 'active'
          },
          {
            id: 'loc_004',
            name: 'North Wing Hostel',
            zone: 'Residential',
            venue_type: 'hostel',
            total_users: 89,
            active_users: 45,
            last_activity: new Date(Date.now() - 5 * 60000).toISOString(),
            status: 'active'
          },
          {
            id: 'loc_005',
            name: 'Event Hall',
            zone: 'Campus Center',
            venue_type: 'event',
            total_users: 0,
            active_users: 0,
            last_activity: new Date(Date.now() - 2 * 3600000).toISOString(),
            status: 'idle'
          }
        ]
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message
      };
    }
  };

  /**
   * Get location detail with full activity logs
   */
  getLocationDetail = async (locationId) => {
    try {
      // In production:
      // const { data: location, error: locError } = await supabase
      //   .from('locations')
      //   .select('*')
      //   .eq('id', locationId)
      //   .single();
      //
      // const { data: logs, error: logsError } = await supabase
      //   .from('activity_logs')
      //   .select(`
      //     id,
      //     user_id,
      //     action_type,
      //     timestamp,
      //     ring_id,
      //     status,
      //     metadata
      //   `)
      //   .eq('location_id', locationId)
      //   .order('timestamp', { ascending: false })
      //   .limit(100);

      await new Promise(r => setTimeout(r, 400));

      const locationMap = {
        loc_001: {
          id: 'loc_001',
          name: 'Main Gate',
          zone: 'Entrance Zone',
          venue_type: 'gate',
          total_users_assigned: 42,
          active_users_count: 18,
          time_window_from: '06:00',
          time_window_to: '23:59',
          last_activity: new Date(Date.now() - 2 * 60000).toISOString()
        },
        loc_002: {
          id: 'loc_002',
          name: 'Cafe Ground Floor',
          zone: 'Block A',
          venue_type: 'cafe',
          total_users_assigned: 156,
          active_users_count: 34,
          time_window_from: '07:00',
          time_window_to: '22:00',
          last_activity: new Date(Date.now() - 1 * 60000).toISOString()
        },
        loc_003: {
          id: 'loc_003',
          name: 'Admin Office',
          zone: 'Block B',
          venue_type: 'office',
          total_users_assigned: 28,
          active_users_count: 12,
          time_window_from: '09:00',
          time_window_to: '18:00',
          last_activity: new Date(Date.now() - 15 * 60000).toISOString()
        },
        loc_004: {
          id: 'loc_004',
          name: 'North Wing Hostel',
          zone: 'Residential',
          venue_type: 'hostel',
          total_users_assigned: 89,
          active_users_count: 45,
          time_window_from: '00:00',
          time_window_to: '23:59',
          last_activity: new Date(Date.now() - 5 * 60000).toISOString()
        },
        loc_005: {
          id: 'loc_005',
          name: 'Event Hall',
          zone: 'Campus Center',
          venue_type: 'event',
          total_users_assigned: 0,
          active_users_count: 0,
          time_window_from: '08:00',
          time_window_to: '20:00',
          last_activity: new Date(Date.now() - 2 * 3600000).toISOString()
        }
      };

      const location = locationMap[locationId] || locationMap.loc_001;

      const logs = [
        {
          id: 'log_001',
          user_id: 'user_042',
          user_name: 'Masked User 1',
          action_type: 'entry',
          timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
          ring_id: 'ring_***2845',
          status: 'success'
        },
        {
          id: 'log_002',
          user_id: 'user_089',
          user_name: 'Masked User 2',
          action_type: 'payment',
          timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
          ring_id: 'ring_***5612',
          status: 'success'
        },
        {
          id: 'log_003',
          user_id: 'user_156',
          user_name: 'Masked User 3',
          action_type: 'exit',
          timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
          ring_id: 'ring_***7834',
          status: 'success'
        },
        {
          id: 'log_004',
          user_id: 'user_203',
          user_name: 'Masked User 4',
          action_type: 'ring_used',
          timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
          ring_id: 'ring_***9021',
          status: 'blocked'
        },
        {
          id: 'log_005',
          user_id: 'user_312',
          user_name: 'Masked User 5',
          action_type: 'entry',
          timestamp: new Date(Date.now() - 18 * 60000).toISOString(),
          ring_id: 'ring_***4456',
          status: 'success'
        }
      ];

      return {
        status: 'success',
        data: {
          location,
          logs
        }
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message
      };
    }
  };

  /**
   * Filter locations by zone
   */
  filterByZone = async (zone) => {
    try {
      // In production:
      // const { data, error } = await supabase
      //   .from('locations')
      //   .select('*')
      //   .eq('zone', zone);

      const allLocations = await this.getAllLocations();
      
      if (allLocations.status !== 'success') {
        return allLocations;
      }

      const filtered = allLocations.data.filter(loc => loc.zone === zone);

      return {
        status: 'success',
        data: filtered
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message
      };
    }
  };

  /**
   * Get activity logs for a location with filters
   */
  getActivityLogs = async (locationId, filters = {}) => {
    try {
      // In production:
      // let query = supabase
      //   .from('activity_logs')
      //   .select('*')
      //   .eq('location_id', locationId);
      //
      // if (filters.timeRange) {
      //   const now = new Date();
      //   let since;
      //   switch(filters.timeRange) {
      //     case 'last_1_hour': since = new Date(now - 60 * 60000); break;
      //     case 'today': since = new Date(now.setHours(0, 0, 0, 0)); break;
      //     case 'custom': since = new Date(filters.customFrom); break;
      //   }
      //   query = query.gte('timestamp', since.toISOString());
      // }
      //
      // if (filters.activityType && filters.activityType !== 'all') {
      //   query = query.eq('action_type', filters.activityType);
      // }
      //
      // const { data, error } = await query.order('timestamp', { ascending: false });

      await new Promise(r => setTimeout(r, 300));

      const allLogs = [
        {
          id: 'log_101',
          location_id: locationId,
          user_id: 'user_001',
          user_name: 'Masked User A',
          action_type: 'entry',
          timestamp: new Date(Date.now() - 1 * 60000).toISOString(),
          ring_id: 'ring_***1234',
          status: 'success'
        },
        {
          id: 'log_102',
          location_id: locationId,
          user_id: 'user_002',
          user_name: 'Masked User B',
          action_type: 'payment',
          timestamp: new Date(Date.now() - 3 * 60000).toISOString(),
          ring_id: 'ring_***5678',
          status: 'success'
        },
        {
          id: 'log_103',
          location_id: locationId,
          user_id: 'user_003',
          user_name: 'Masked User C',
          action_type: 'exit',
          timestamp: new Date(Date.now() - 7 * 60000).toISOString(),
          ring_id: 'ring_***9101',
          status: 'success'
        },
        {
          id: 'log_104',
          location_id: locationId,
          user_id: 'user_004',
          user_name: 'Masked User D',
          action_type: 'ring_used',
          timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
          ring_id: 'ring_***1121',
          status: 'blocked'
        }
      ];

      // Apply filters
      let filtered = allLogs;

      if (filters.activityType && filters.activityType !== 'all') {
        filtered = filtered.filter(log => log.action_type === filters.activityType);
      }

      if (filters.timeRange) {
        const now = new Date();
        let since;
        switch (filters.timeRange) {
          case 'last_1_hour':
            since = new Date(now - 60 * 60000);
            break;
          case 'today':
            since = new Date(now.setHours(0, 0, 0, 0));
            break;
          case 'custom':
            since = new Date(filters.customFrom);
            break;
          default:
            since = new Date(0);
        }
        filtered = filtered.filter(log => new Date(log.timestamp) >= since);
      }

      return {
        status: 'success',
        data: filtered
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message
      };
    }
  };

  /**
   * Subscribe to real-time location updates
   */
  subscribeToLocationUpdates = (locationId, callback) => {
    try {
      // In production:
      // const subscription = supabase
      //   .channel(`location:${locationId}`)
      //   .on('postgres_changes', 
      //     { event: '*', schema: 'public', table: 'locations', filter: `id=eq.${locationId}` },
      //     (payload) => callback(payload)
      //   )
      //   .subscribe();

      // Mock subscription - simulate real-time updates
      const interval = setInterval(() => {
        const mockUpdate = {
          eventType: 'UPDATE',
          new: {
            id: locationId,
            active_users: Math.floor(Math.random() * 50),
            last_activity: new Date().toISOString()
          }
        };
        callback(mockUpdate);
      }, 5000);

      this.subscriptions[locationId] = interval;
      return () => clearInterval(interval);
    } catch (error) {
      console.error('Subscription error:', error);
      return null;
    }
  };

  /**
   * Subscribe to activity logs in real-time
   */
  subscribeToActivityLogs = (locationId, callback) => {
    try {
      // In production:
      // const subscription = supabase
      //   .channel(`logs:${locationId}`)
      //   .on('postgres_changes',
      //     { event: 'INSERT', schema: 'public', table: 'activity_logs', filter: `location_id=eq.${locationId}` },
      //     (payload) => callback(payload.new)
      //   )
      //   .subscribe();

      // Mock subscription - simulate new logs
      const interval = setInterval(() => {
        const actions = ['entry', 'exit', 'payment', 'ring_used'];
        const statuses = ['success', 'blocked'];
        const mockLog = {
          id: `log_${Date.now()}`,
          user_id: `user_${Math.floor(Math.random() * 1000)}`,
          user_name: `Masked User ${String.fromCharCode(65 + Math.random() * 26)}`,
          action_type: actions[Math.floor(Math.random() * actions.length)],
          timestamp: new Date().toISOString(),
          ring_id: `ring_***${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
          status: statuses[Math.floor(Math.random() * statuses.length)]
        };
        callback(mockLog);
      }, 8000);

      this.subscriptions[`logs_${locationId}`] = interval;
      return () => clearInterval(interval);
    } catch (error) {
      console.error('Subscription error:', error);
      return null;
    }
  };

  /**
   * Unsubscribe from real-time updates
   */
  unsubscribe = (subscriptionId) => {
    try {
      if (this.subscriptions[subscriptionId]) {
        clearInterval(this.subscriptions[subscriptionId]);
        delete this.subscriptions[subscriptionId];
      }
    } catch (error) {
      console.error('Unsubscribe error:', error);
    }
  };

  /**
   * Get unique zones
   */
  getZones = async () => {
    try {
      const locations = await this.getAllLocations();
      if (locations.status !== 'success') {
        return locations;
      }

      const zones = [...new Set(locations.data.map(loc => loc.zone))];
      return {
        status: 'success',
        data: zones
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message
      };
    }
  };
}

export default new LocationService();
