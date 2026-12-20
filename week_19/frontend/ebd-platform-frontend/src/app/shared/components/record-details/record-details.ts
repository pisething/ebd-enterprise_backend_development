import { StatusBadgeComponent } from '../status-badge/status-badge';
import { Component, computed, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Row } from '../../../core/http/api.models';
import { ResourceAction, ResourceDefinition } from '../../models/resource-definition';
import { cellText, fieldLabel, isStatusField } from '../../utils/display-format';

@Component({
  selector: 'ebd-record-details',
  imports: [FormsModule, StatusBadgeComponent],
  templateUrl: './record-details.html',
  styleUrl: './record-details.css',
})
export class RecordDetailsComponent {
  readonly row = input.required<Row>();
  readonly resource = input.required<ResourceDefinition>();
  readonly busy = input(false);
  readonly edited = output<void>();
  readonly closed = output<void>();
  readonly actionRequested = output<{ action: ResourceAction; reason: string }>();
  protected readonly isStatus = isStatusField;
  protected readonly label = fieldLabel;
  protected readonly text = cellText;
  protected readonly reason = signal('');
  protected readonly entries = computed(() => Object.entries(this.row()));
  protected readonly actions = computed(() => {
    const resource = this.resource();
    const status = String(this.row()[resource.statusKey || 'status']);
    return (resource.actions ?? []).filter(
      (action) => !action.states || action.states.includes(status),
    );
  });
  protected readonly needsReason = computed(() => this.actions().some((action) => action.reason));

  constructor() {
    effect(() => {
      this.row();
      this.reason.set('');
    });
  }
}
