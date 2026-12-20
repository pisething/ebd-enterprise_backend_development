import { Component, input, output } from '@angular/core';
import { Row } from '../../../core/http/api.models';
import { DynamicFormComponent } from '../../../shared/components/dynamic-form/dynamic-form';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge';
import { cellText } from '../../../shared/utils/display-format';
import { ownerFields } from './owner-profile.fields';

@Component({
  selector: 'ebd-owner-profile',
  imports: [DynamicFormComponent, StatusBadgeComponent],
  templateUrl: './owner-profile.html',
  styleUrl: './owner-profile.css',
})
export class OwnerProfileComponent {
  readonly owner = input.required<Row>();
  readonly editable = input.required<boolean>();
  readonly busy = input(false);
  readonly saved = output<Record<string, unknown>>();
  readonly submitted = output<void>();
  protected readonly fields = ownerFields;
  protected readonly text = cellText;
}
