export interface FormField {
  key: string;
  label: string;
  type?: string;
  required?: boolean;
  options?: readonly string[];
  initial?: string;
  max?: number;
  pattern?: string;
}
