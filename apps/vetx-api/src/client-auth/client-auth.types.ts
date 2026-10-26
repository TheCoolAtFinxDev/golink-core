import { VetxUserRole } from '../../generated/prisma';

export interface ClientAuthUser {
  id: string;
  clientId: string;
  email: string;
  name: string;
  role: VetxUserRole;
}
