import { Injectable } from '@angular/core';
import { AccessMembership, User } from 'src/app/store/Authentication/auth.models';

type PermissionMatch = 'all' | 'any';

@Injectable({ providedIn: 'root' })
export class AccessControlService {
  getCurrentUser(): User | null {
    const rawUser = sessionStorage.getItem('currentUser');
    if (!rawUser) {
      return null;
    }

    try {
      const parsed = JSON.parse(rawUser) as User & { user?: User };
      // Sessions stored before the login fix kept the raw { token, user } response.
      return parsed.user && !parsed.email ? { ...parsed.user, token: parsed.token } : parsed;
    } catch {
      return null;
    }
  }

  getCapabilities(): string[] {
    return this.getCurrentUser()?.capabilities ?? [];
  }

  getVisibleModules(): string[] {
    return this.getCurrentUser()?.visibleModules ?? [];
  }

  getPrimaryOrganizationId(): string | null {
    return this.getCurrentUser()?.primaryOrganizationId ?? null;
  }

  getAccessMemberships(): AccessMembership[] {
    return this.getCurrentUser()?.accessMemberships ?? [];
  }

  canAccessAnyOrganization(): boolean {
    return this.can('organization.read.any');
  }

  getScopedOrganizationMembership(): AccessMembership | null {
    const memberships = this.getAccessMemberships();
    if (!memberships.length) {
      return null;
    }

    const primaryOrganizationId = this.getPrimaryOrganizationId();
    if (primaryOrganizationId) {
      const primaryMembership = memberships.find(
        (membership) => membership.organizationId === primaryOrganizationId,
      );
      if (primaryMembership) {
        return primaryMembership;
      }
    }

    return memberships[0] ?? null;
  }

  getScopedOrganizationId(): string | null {
    return this.getScopedOrganizationMembership()?.organizationId ?? null;
  }

  resolveOrganizationId(requestedOrganizationId?: string | null): string {
    const normalizedRequested = requestedOrganizationId?.trim() ?? '';
    if (this.canAccessAnyOrganization()) {
      return normalizedRequested;
    }

    return this.getScopedOrganizationId() ?? normalizedRequested;
  }

  getOrganizationLabel(organizationId?: string | null): string {
    if (!organizationId?.trim()) {
      return '';
    }

    const membership = this.getAccessMemberships().find(
      (item) => item.organizationId === organizationId,
    );

    return (
      membership?.organizationName?.trim() ||
      membership?.organizationCode?.trim() ||
      organizationId
    );
  }

  can(permission: string): boolean {
    const caps = this.getCapabilities();
    return caps.includes('*') || caps.includes(permission);
  }

  /** Super admins (scope SYSTEM_OWNER) act platform-wide; everyone else is merchant-scoped. */
  isPlatformAdmin(): boolean {
    const user = this.getCurrentUser() as (User & { isSuperAdmin?: boolean }) | null;
    return !!user && (user.isSuperAdmin === true || user.scope === 'SYSTEM_OWNER' || this.getCapabilities().includes('*'));
  }

  /**
   * Whether to show a control. Mirrors the API (permission code + @PlatformOnly). Display only:
   * the API enforces the same rule on every request.
   */
  allows(permission: string, platformOnly = false): boolean {
    if (platformOnly && !this.isPlatformAdmin()) return false;
    return this.can(permission);
  }

  canAny(permissions: string[]): boolean {
    if (!permissions.length) {
      return true;
    }

    return permissions.some((permission) => this.can(permission));
  }

  canAll(permissions: string[]): boolean {
    return permissions.every((permission) => this.can(permission));
  }

  hasModule(moduleName: string): boolean {
    return this.getVisibleModules().includes(moduleName);
  }

  hasOrganizationPermission(permission: string, organizationId: string): boolean {
    return this.getAccessMemberships().some(
      (membership) =>
        membership.organizationId === organizationId &&
        membership.permissions.includes(permission),
    );
  }

  matchesPermissions(
    permissions: string[] = [],
    mode: PermissionMatch = 'all',
  ): boolean {
    if (!permissions.length) {
      return true;
    }

    return mode === 'all'
      ? this.canAll(permissions)
      : this.canAny(permissions);
  }
}
