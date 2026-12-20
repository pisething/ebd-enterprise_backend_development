import { FormField } from './form-field';

export interface ResourceAction {
  label: string;
  method: string;
  path: string;
  states?: readonly string[];
  reason?: boolean;
}

export interface ResourceDefinition {
  title: string;
  description?: string;
  detailLabel?: string;
  path: string;
  createPath?: string;
  columns: readonly string[];
  fields?: readonly FormField[];
  paged?: boolean;
  statusKey?: string;
  statuses?: readonly string[];
  actions?: readonly ResourceAction[];
  readOnly?: boolean;
  detail?: boolean;
}
