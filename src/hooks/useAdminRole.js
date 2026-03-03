import { useAuth } from '../context/AuthContext';

export const ADMIN_ROLES = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    CO_ADMIN: 'CO_ADMIN',
    SUB_ADMIN: 'SUB_ADMIN',
};

export const PERMISSIONS = {
    VIEW_USERS: 'can_view_users',
    VIEW_LOGS: 'can_view_logs',
    MANAGE_RINGS: 'can_manage_rings',
    BLOCK_RINGS: 'can_block_ring',
    UNBLOCK_RINGS: 'can_unblock_ring',
    VIEW_PAYMENTS: 'can_view_payments',
    SUSPEND_USER: 'can_suspend_user',
};

export const useAdminRole = () => {
    const { state } = useAuth();
    const user = state?.user || {};
    const { role, regions = [], permissions = [] } = user;

    const isSuperAdmin = role === ADMIN_ROLES.SUPER_ADMIN;
    const isCoAdmin = role === ADMIN_ROLES.CO_ADMIN;
    const isSubAdmin = role === ADMIN_ROLES.SUB_ADMIN;

    /**
     * Checks if user has a specific permission.
     * Super Admins have ALL permissions implicitly.
     */
    const hasPermission = (permission) => {
        if (isSuperAdmin) return true;

        // Co-Admins generally have read/write in their region, 
        // but specific granular permissions can still be checked if we stored them.
        // Assuming Co-Admins have high privilege in their region:
        if (isCoAdmin) return true;

        // Sub-Admins need explicit permission
        if (isSubAdmin) {
            // Logic depends on how permissions are stored in your auth state.
            // If permissions is an array of strings:
            return permissions.includes(permission);
        }

        return false;
    };

    /**
     * Checks if user is allowed to manage a specific region.
     */
    const canManageRegion = (regionId) => {
        if (isSuperAdmin) return true;
        if ((isCoAdmin || isSubAdmin) && regions.includes(regionId)) return true;
        return false;
    };

    return {
        role,
        regions,
        isSuperAdmin,
        isCoAdmin,
        isSubAdmin,
        hasPermission,
        canManageRegion,

        // Capability flags (Easy accessors)
        canCreateAdmin: isSuperAdmin || isCoAdmin, // Co-admin can create Sub-admin
        canManageIAM: isSuperAdmin || isCoAdmin, // Access to "Admin Access Control"
        canGlobalSearch: isSuperAdmin,
    };
};
