import { Component, OnInit, EventEmitter, Output, Inject, DOCUMENT } from '@angular/core';
import { Router } from '@angular/router';

import { EventService } from '../../core/services/event.service';
import { AuthenticationService } from '../../core/services/auth.service';
import { AccessControlService } from '../../core/services/access-control.service';

/** Which environment this portal is serving, from its hostname. Shown as a badge so test data is
 *  never mistaken for production. */
export function environmentLabelFor(hostname: string): string {
  if (hostname.startsWith('sandbox.') || hostname.includes('.sandbox.')) return 'SANDBOX';
  if (hostname === 'localhost' || hostname === '127.0.0.1') return 'LOCAL';
  if (hostname.startsWith('staging.') || hostname.startsWith('test.')) return 'TEST';
  return '';
}

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss'],
  standalone: false,
})
export class TopbarComponent implements OnInit {
  @Output() mobileMenuButtonClicked = new EventEmitter();
  element: any;
  mode: string | undefined;
  displayName = 'Portal user';
  email = '';
  roleLabel = '';
  initials = '?';
  environmentLabel = environmentLabelFor(window.location.hostname);

  constructor(
    @Inject(DOCUMENT) private document: any,
    private eventService: EventService,
    private authService: AuthenticationService,
    private accessControl: AccessControlService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.element = document.documentElement;
    const user = this.accessControl.getCurrentUser() as (Record<string, any> | null);
    this.displayName = user?.['name']?.trim() || user?.['email'] || 'Portal user';
    this.email = user?.['email'] ?? '';
    this.initials = this.displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((w: string) => w[0]!.toUpperCase()).join('') || '?';
    if (user?.['isSuperAdmin']) {
      this.roleLabel = 'Platform administrator';
    } else {
      const membership = this.accessControl.getScopedOrganizationMembership();
      this.roleLabel = membership ? `${membership.role} · ${membership.organizationName ?? ''}`.trim() : '';
    }
  }

  toggleMobileMenu(event: any) {
    document.querySelector('.hamburger-icon')?.classList.toggle('open');
    event.preventDefault();
    this.mobileMenuButtonClicked.emit();
  }

  fullscreen() {
    document.body.classList.toggle('fullscreen-enable');
    if (!document.fullscreenElement) {
      this.element.requestFullscreen?.();
    } else {
      this.document.exitFullscreen?.();
    }
  }

  changeMode(mode: string) {
    this.mode = mode;
    this.eventService.broadcast('changeMode', mode);
    document.documentElement.setAttribute('data-bs-theme', mode === 'dark' ? 'dark' : 'light');
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  windowScroll() {
    const scrolled = document.body.scrollTop > 80 || document.documentElement.scrollTop > 80;
    document.getElementById('page-topbar')?.classList.toggle('topbar-shadow', scrolled);
  }
}
