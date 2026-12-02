import { Pipe, PipeTransform, inject } from '@angular/core';
import { AccessControlService } from 'src/app/core/services/access-control.service';

/**
 * `*ngIf="'payments.retry' | can"` — or `'merchants.suspend' | can:'platform'` for actions the API
 * reserves for platform administrators. Hides controls the signed-in user cannot use; the API still
 * enforces the same rule.
 */
@Pipe({ name: 'can', standalone: true })
export class CanPipe implements PipeTransform {
  private readonly access = inject(AccessControlService);

  transform(permission: string, mode?: 'platform'): boolean {
    return this.access.allows(permission, mode === 'platform');
  }
}
