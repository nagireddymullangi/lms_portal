package com.lms.enterprise.security;

public final class TenantContext {
    private static final ThreadLocal<Long> CURRENT_ORG_ID = new ThreadLocal<>();
    private static final ThreadLocal<Long> CURRENT_BRANCH_ID = new ThreadLocal<>();

    private TenantContext() {}

    public static void setOrganizationId(Long orgId) {
        CURRENT_ORG_ID.set(orgId);
    }

    public static Long getOrganizationId() {
        return CURRENT_ORG_ID.get();
    }

    public static void setBranchId(Long branchId) {
        CURRENT_BRANCH_ID.set(branchId);
    }

    public static Long getBranchId() {
        return CURRENT_BRANCH_ID.get();
    }

    public static void clear() {
        CURRENT_ORG_ID.remove();
        CURRENT_BRANCH_ID.remove();
    }
}
