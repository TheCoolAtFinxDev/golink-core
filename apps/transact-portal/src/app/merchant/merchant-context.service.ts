import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { MerchantApiService, MerchantMe } from './merchant-api.service';

/** The signed-in merchant user and their merchant, loaded once per session by the layout. */
@Injectable({ providedIn: 'root' })
export class MerchantContextService {
  private readonly api = inject(MerchantApiService);
  readonly me = signal<MerchantMe | null>(null);

  load(): Observable<MerchantMe> {
    return this.api.me().pipe(tap((me) => this.me.set(me)));
  }

  isAdmin(): boolean {
    return this.me()?.role === 'ADMIN';
  }
}
