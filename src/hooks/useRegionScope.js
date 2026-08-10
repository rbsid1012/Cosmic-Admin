import { useAdminRole } from './useAdminRole';

export const useRegionScope = () => {
    const { isSuperAdmin, regions } = useAdminRole();

    /**
     * Scopes a database query (or filter object) to the user's allowed regions.
     * 
     * @param {Object} baseQuery - The initial query parameters or object
     * @param {string} regionField - The field name in the data that holds the region ID (default: 'region_id')
     * @returns {Object} - The modified query object with region filters applied
     */
    const scopeData = (dataList, regionField = 'region_id') => {
        if (isSuperAdmin) return dataList;

        // Return only items where the item[regionField] is in the user's regions list
        return dataList.filter(item => regions.includes(item[regionField]));
    };

    /**
     * Generates Supabase filter conditions.
     * Usage: query = supabase.from('...').select('*'); query = scopeQuery(query);
      */
    const scopeQuery = (supabaseQuery, regionField = 'region_id') => {
        if (isSuperAdmin) {
            return supabaseQuery;
        }

        if (regions.length === 0) {
            // If no regions assigned, return nothing (safety fallback)
            // Applying a filter that is always false
            return supabaseQuery.eq('id', '00000000-0000-0000-0000-000000000000');
        }

        if (regions.length === 1) {
            return supabaseQuery.eq(regionField, regions[0]);
        } else {
            // 'in' expects an array
            return supabaseQuery.in(regionField, regions);
        }
    };

    return {
        scopeData,
        scopeQuery,
        userRegions: regions,
    };
};
