import { Component, input, output } from '@angular/core';
import { StatusBadgeComponent } from '../status-badge/status-badge';
import { Row } from '../../../core/http/api.models';
import { cellText, fieldLabel, isStatusField } from '../../utils/display-format';

@Component({
  selector: 'ebd-record-table',
  imports: [StatusBadgeComponent],
  templateUrl: './record-table.html',
  styleUrl: './record-table.css',
})
export class RecordTableComponent {
  readonly columns = input.required<readonly string[]>();
  readonly rows = input.required<readonly Row[]>();
  readonly busy = input(false);
  readonly viewLabel = input('View');
  readonly viewed = output<Row>();
  protected readonly isStatus = isStatusField;
  protected readonly label = fieldLabel;
  protected readonly text = cellText;
}
