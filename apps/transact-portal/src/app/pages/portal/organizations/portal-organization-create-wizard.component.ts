import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Merchant, PortalApiService } from '../shared/portal-api.service';
import { apiError } from '../shared/four-eyes';

/** "Test Café & Co. Ltd" → "test-cafe-and-co-ltd": accents transliterated, one hyphen between words. */
export function slugify(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

@Component({
  selector: 'app-portal-organization-create-wizard',
  templateUrl: './portal-organization-create-wizard.component.html',
  styleUrls: ['./portal-organization-create-wizard.component.scss'],
  standalone: false,
})
export class PortalOrganizationCreateWizardComponent {
  saving = false;
  error = '';

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(-[a-z0-9]+)*$/)]],
  });

  constructor(
    public readonly activeModal: NgbActiveModal,
    private readonly fb: FormBuilder,
    private readonly api: PortalApiService,
  ) {}

  /** Once the slug is edited by hand, the name stops overwriting it. */
  private slugEdited = false;

  onNameChange(): void {
    if (this.slugEdited) return;
    this.form.get('slug')!.setValue(slugify(this.form.get('name')!.value ?? ''), { emitEvent: false });
  }

  onSlugInput(): void {
    this.slugEdited = true;
  }

  create(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, slug } = this.form.getRawValue();
    this.saving = true;
    this.error = '';

    this.api.createMerchant({ name: name!.trim(), slug: slug!.trim() }).subscribe({
      next: (merchant: Merchant) => {
        this.saving = false;
        this.activeModal.close(merchant);
      },
      error: (err) => {
        this.saving = false;
        this.error = apiError(err, 'Failed to create merchant.');
      },
    });
  }
}
