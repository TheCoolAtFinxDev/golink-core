export interface AuthUser {
  id: string;
  email: string;
  name: string;
  isSuperAdmin: boolean;
  permissions: string[];
  permissionsRequiring4Eyes: string[];
  merchantIds: string[];
}

export interface MerchantAuthUser {
  id: string;
  merchantId: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'VIEWER';
}
