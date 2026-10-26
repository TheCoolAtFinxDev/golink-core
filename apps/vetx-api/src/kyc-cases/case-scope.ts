import { DecisionActorType } from '../../generated/prisma';

/**
 * Who is acting on a case. Client scopes are confined to their own client's
 * cases; the staff scope is the only one that crosses tenant boundaries, and
 * it has to be constructed explicitly — there's no "no clientId means all".
 */
export type CaseScope =
  | {
      kind: 'client';
      clientId: string;
      actorType: 'CLIENT_API' | 'CLIENT_USER';
      actorId: string;
    }
  | { kind: 'staff'; actorId: string };

export const apiClientScope = (clientId: string): CaseScope => ({
  kind: 'client',
  clientId,
  actorType: DecisionActorType.CLIENT_API,
  actorId: clientId,
});

export const clientUserScope = (clientId: string, userId: string): CaseScope => ({
  kind: 'client',
  clientId,
  actorType: DecisionActorType.CLIENT_USER,
  actorId: userId,
});

export const staffScope = (staffUserId: string): CaseScope => ({
  kind: 'staff',
  actorId: staffUserId,
});

export const scopeWhere = (scope: CaseScope) => (scope.kind === 'client' ? { clientId: scope.clientId } : {});

export const scopeActorType = (scope: CaseScope): DecisionActorType =>
  scope.kind === 'client' ? scope.actorType : DecisionActorType.STAFF;
