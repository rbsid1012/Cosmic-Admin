// LOCATION MONITORING - CODE EXAMPLES & SNIPPETS
// Use these to understand and extend the system

// ============================================
// 1. BASIC USAGE - HOW TO USE THE SERVICE
// ============================================

import locationService from '../services/locationService';

// GET ALL LOCATIONS
const getAllLocations = async () => {
  const result = await locationService.getAllLocations();
  if (result.status === 'success') {
    console.log('Locations:', result.data);
  }
};

// GET LOCATION DETAIL
const getDetail = async (locationId) => {
  const result = await locationService.getLocationDetail(locationId);
  if (result.status === 'success') {
    console.log('Location:', result.data.location);
    console.log('Logs:', result.data.logs);
  }
};

// GET ZONES
const loadZones = async () => {
  const result = await locationService.getZones();
  if (result.status === 'success') {
    console.log('Available zones:', result.data);
  }
};

// FILTER BY ZONE
const filterByZone = async (zone) => {
  const result = await locationService.filterByZone(zone);
  if (result.status === 'success') {
    console.log('Locations in zone:', result.data);
  }
};

// GET ACTIVITY LOGS WITH FILTERS
const getFilteredLogs = async (locationId) => {
  const filters = {
    timeRange: 'last_1_hour',      // 'all' | 'last_1_hour' | 'today' | 'custom'
    activityType: 'entry',           // 'all' | 'entry' | 'exit' | 'payment' | 'ring_used'
    customFrom: new Date(Date.now() - 60 * 60000).toISOString()
  };
  
  const result = await locationService.getActivityLogs(locationId, filters);
  if (result.status === 'success') {
    console.log('Filtered logs:', result.data);
  }
};

// ============================================
// 2. REAL-TIME SUBSCRIPTIONS
// ============================================

// SUBSCRIBE TO LOCATION UPDATES
const subscribeToLocation = (locationId) => {
  const unsubscribe = locationService.subscribeToLocationUpdates(
    locationId,
    (update) => {
      console.log('Location updated:', update.new);
      // Update your state here
      setRealTimeData(prev => ({
        ...prev,
        [locationId]: update.new
      }));
    }
  );

  // IMPORTANT: Cleanup on component unmount
  return unsubscribe;
};

// SUBSCRIBE TO ACTIVITY LOGS
const subscribeToLogs = (locationId) => {
  const unsubscribe = locationService.subscribeToActivityLogs(
    locationId,
    (newLog) => {
      console.log('New log:', newLog);
      // Prepend new log to your logs array
      setLogs(prev => [newLog, ...prev]);
    }
  );

  return unsubscribe;
};

// CLEANUP SUBSCRIPTIONS
const cleanupSubscription = (subscriptionId) => {
  locationService.unsubscribe(subscriptionId);
};

// ============================================
// 3. REACT COMPONENT PATTERNS
// ============================================

// PATTERN 1: LOAD DATA ON MOUNT
useEffect(() => {
  const loadData = async () => {
    const result = await locationService.getAllLocations();
    if (result.status === 'success') {
      setLocations(result.data);
    }
  };
  
  loadData();
}, []);

// PATTERN 2: SUBSCRIBE ON MOUNT, CLEANUP ON UNMOUNT
useEffect(() => {
  const unsubscribe = locationService.subscribeToLocationUpdates(
    locationId,
    (update) => {
      setRealTimeData(update.new);
    }
  );

  // Cleanup
  return () => {
    if (unsubscribe) unsubscribe();
  };
}, [locationId]);

// PATTERN 3: FILTER STATE
const [searchText, setSearchText] = useState('');
const [selectedZone, setSelectedZone] = useState('All');
const [filteredLocations, setFilteredLocations] = useState([]);

useEffect(() => {
  let filtered = locations;

  if (selectedZone !== 'All') {
    filtered = filtered.filter(loc => loc.zone === selectedZone);
  }

  if (searchText.trim()) {
    const search = searchText.toLowerCase();
    filtered = filtered.filter(
      loc => 
        loc.name.toLowerCase().includes(search) ||
        loc.zone.toLowerCase().includes(search)
    );
  }

  setFilteredLocations(filtered);
}, [selectedZone, searchText, locations]);

// ============================================
// 4. PRODUCTION IMPLEMENTATION PATTERNS
// ============================================

// REPLACE MOCK: getAllLocations() in locationService.js
// BEFORE (mock):
getAllLocations = async () => {
  await this.delay();
  return {
    status: 'success',
    data: [
      { id: 'loc_001', name: 'Main Gate', ... }
    ]
  };
};

// AFTER (Supabase):
getAllLocations = async () => {
  try {
    const { data, error } = await supabase
      .from('locations')
      .select(`
        id,
        name,
        zone,
        venue_type,
        coordinates,
        (SELECT COUNT(*) FROM activity_logs 
         WHERE location_id = locations.id) as total_users,
        (SELECT COUNT(*) FROM activity_logs 
         WHERE location_id = locations.id 
         AND timestamp > now() - interval '30 minutes') as active_users,
        (SELECT MAX(timestamp) FROM activity_logs 
         WHERE location_id = locations.id) as last_activity
      `)
      .eq('is_active', true)
      .order('name');

    if (error) throw error;

    return {
      status: 'success',
      data: data.map(loc => ({
        ...loc,
        status: loc.active_users > 0 ? 'active' : 'idle'
      }))
    };
  } catch (error) {
    return { status: 'error', message: error.message };
  }
};

// ============================================
// 5. REAL-TIME SUBSCRIPTION PATTERNS
// ============================================

// REPLACE MOCK: subscribeToLocationUpdates() in locationService.js
// BEFORE (mock):
subscribeToLocationUpdates = (locationId, callback) => {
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
};

// AFTER (Supabase real-time):
subscribeToLocationUpdates = (locationId, callback) => {
  try {
    const subscription = supabase
      .channel(`location:${locationId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'locations',
          filter: `id=eq.${locationId}`
        },
        (payload) => {
          callback({
            eventType: payload.eventType,
            new: payload.new
          });
        }
      )
      .subscribe();

    this.subscriptions[locationId] = subscription;
    
    return () => {
      supabase.removeChannel(subscription);
    };
  } catch (error) {
    console.error('Subscription error:', error);
    return null;
  }
};

// ============================================
// 6. ERROR HANDLING PATTERNS
// ============================================

// TRY-CATCH WITH USER FEEDBACK
const loadLocationsWithErrorHandling = async () => {
  try {
    setLoading(true);
    setError(null);
    
    const result = await locationService.getAllLocations();
    
    if (result.status === 'success') {
      setLocations(result.data);
    } else {
      setError(result.message || 'Failed to load locations');
    }
  } catch (err) {
    setError('An unexpected error occurred');
    console.error(err);
  } finally {
    setLoading(false);
  }
};

// SUBSCRIPTION ERROR HANDLING
const subscribeWithErrorHandling = (locationId) => {
  try {
    const unsubscribe = locationService.subscribeToLocationUpdates(
      locationId,
      (update) => {
        setRealTimeData(prev => ({
          ...prev,
          [locationId]: update.new
        }));
      }
    );

    if (!unsubscribe) {
      console.warn('Subscription failed for location:', locationId);
      setError('Real-time updates unavailable');
    }

    return unsubscribe;
  } catch (error) {
    console.error('Subscription error:', error);
    setError('Could not establish real-time connection');
    return null;
  }
};

// ============================================
// 7. PERFORMANCE OPTIMIZATION PATTERNS
// ============================================

// PAGINATION
const [page, setPage] = useState(1);
const ITEMS_PER_PAGE = 20;

const loadNextPage = async () => {
  const result = await locationService.getAllLocations();
  const paginatedData = result.data.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );
  setLocations(prev => [...prev, ...paginatedData]);
  setPage(prev => prev + 1);
};

// DEBOUNCED SEARCH
import { debounce } from 'lodash'; // or implement simple debounce

const debouncedSearch = debounce((searchText) => {
  setSearchText(searchText);
}, 300);

// MEMOIZATION
const memoizedFilteredLocations = useMemo(() => {
  return locations.filter(loc => {
    if (selectedZone !== 'All' && loc.zone !== selectedZone) return false;
    if (searchText && !loc.name.toLowerCase().includes(searchText.toLowerCase())) {
      return false;
    }
    return true;
  });
}, [locations, selectedZone, searchText]);

// ============================================
// 8. TESTING PATTERNS
// ============================================

// UNIT TEST EXAMPLE
describe('locationService', () => {
  test('getAllLocations returns locations', async () => {
    const result = await locationService.getAllLocations();
    expect(result.status).toBe('success');
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBeGreaterThan(0);
  });

  test('getLocationDetail returns correct structure', async () => {
    const result = await locationService.getLocationDetail('loc_001');
    expect(result.status).toBe('success');
    expect(result.data).toHaveProperty('location');
    expect(result.data).toHaveProperty('logs');
  });

  test('filterByZone filters locations correctly', async () => {
    const result = await locationService.filterByZone('Block A');
    expect(result.status).toBe('success');
    result.data.forEach(loc => {
      expect(loc.zone).toBe('Block A');
    });
  });
});

// COMPONENT TEST EXAMPLE
describe('LocationsMonitoringScreen', () => {
  test('renders location list', async () => {
    const { getByText } = render(<LocationsMonitoringScreen navigation={{}} />);
    await waitFor(() => {
      expect(getByText(/locations found/i)).toBeInTheDocument();
    });
  });

  test('filters locations by zone', async () => {
    const { getByText } = render(<LocationsMonitoringScreen navigation={{}} />);
    fireEvent.press(getByText('Block A'));
    await waitFor(() => {
      expect(getByText(/Block A/i)).toBeInTheDocument();
    });
  });
});

// ============================================
// 9. DATA FORMAT EXAMPLES
// ============================================

// LOCATION OBJECT
const locationExample = {
  id: 'loc_001',
  name: 'Main Gate',
  zone: 'Entrance Zone',
  venue_type: 'gate',
  total_users: 42,
  active_users: 18,
  last_activity: '2026-01-17T14:30:00Z',
  status: 'active'
};

// ACTIVITY LOG OBJECT
const logExample = {
  id: 'log_001',
  user_id: 'user_042',
  user_name: 'Masked User 1',
  action_type: 'entry',
  timestamp: '2026-01-17T14:30:00Z',
  ring_id: 'ring_***2845',
  status: 'success'
};

// FILTER OBJECT
const filterExample = {
  timeRange: 'last_1_hour',         // 'all' | 'last_1_hour' | 'today' | 'custom'
  activityType: 'entry',              // 'all' | 'entry' | 'exit' | 'payment' | 'ring_used'
  customFrom: '2026-01-17T13:30:00Z'  // optional, used when timeRange === 'custom'
};

// SERVICE RESPONSE OBJECT
const responseExample = {
  status: 'success',  // 'success' | 'error'
  data: [],           // result data or undefined on error
  message: 'Optional error message'
};

// ============================================
// 10. COMMON TASKS
// ============================================

// TASK 1: Monitor specific location in real-time
const monitorLocation = async (locationId) => {
  // Get initial data
  const detailResult = await locationService.getLocationDetail(locationId);
  if (detailResult.status === 'success') {
    setLocation(detailResult.data.location);
    setLogs(detailResult.data.logs);
  }

  // Subscribe to real-time updates
  const unsubscribe = locationService.subscribeToActivityLogs(
    locationId,
    (newLog) => {
      setLogs(prev => [newLog, ...prev]);
    }
  );

  return unsubscribe;
};

// TASK 2: Get all activities in last hour
const getRecentActivities = async (locationId) => {
  const result = await locationService.getActivityLogs(
    locationId,
    { timeRange: 'last_1_hour' }
  );
  return result.status === 'success' ? result.data : [];
};

// TASK 3: Find blocked activities
const findBlockedActivities = async (locationId) => {
  const result = await locationService.getActivityLogs(locationId);
  if (result.status === 'success') {
    return result.data.filter(log => log.status === 'blocked');
  }
  return [];
};

// TASK 4: Get zone summary
const getZoneSummary = async (zone) => {
  const result = await locationService.filterByZone(zone);
  if (result.status === 'success') {
    const totalUsers = result.data.reduce((sum, loc) => sum + loc.total_users, 0);
    const activeUsers = result.data.reduce((sum, loc) => sum + loc.active_users, 0);
    return {
      zone,
      locations: result.data.length,
      totalUsers,
      activeUsers,
      averageUsersPerLocation: totalUsers / result.data.length
    };
  }
  return null;
};

// ============================================
// END OF CODE EXAMPLES
// ============================================

// For more details, see:
// - LOCATION_MONITORING_GUIDE.md
// - LOCATION_MONITORING_QUICK_REFERENCE.md
// - Source files in src/services/ and src/screens/
