import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'ebd-status',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.css',
})
export class StatusBadgeComponent {
  readonly value = input.required<unknown>();
  protected readonly state = computed(() => {
    const value = this.value();
    return typeof value === 'boolean' ? (value ? 'ACTIVE' : 'INACTIVE') : String(value ?? '');
  });
  protected readonly label = computed(() =>
    this.state() ? this.state().toLowerCase().replaceAll('_', ' ') : 'Unknown',
  );
  protected readonly tone = computed(() => {
    const state = this.state().toUpperCase();
    if (['ACTIVE', 'APPROVED', 'VERIFIED', 'COMPLETED', 'ENABLED'].includes(state))
      return 'success';
    if (state.startsWith('PENDING') || state === 'PROCESSING') return 'warning';
    if (['REJECTED', 'SUSPENDED', 'BLOCKED', 'FAILED', 'DISABLED'].includes(state)) return 'danger';
    return 'neutral';
  });
}
