import {
  Component,
  TemplateRef,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/http/api.service';
import { Page, Row } from '../../../core/http/api.models';
import { errorMessage } from '../../../core/http/api-error';
import { ResourceAction, ResourceDefinition } from '../../models/resource-definition';
import { resourceListPath } from '../../utils/resource-query';
import { DynamicFormComponent } from '../dynamic-form/dynamic-form';
import { RecordTableComponent } from '../record-table/record-table';
import { RecordDetailsComponent } from '../record-details/record-details';

@Component({
  selector: 'ebd-workspace',
  imports: [
    NgTemplateOutlet,
    FormsModule,
    DynamicFormComponent,
    RecordTableComponent,
    RecordDetailsComponent,
  ],
  templateUrl: './resource-workspace.html',
  styleUrl: './resource-workspace.css',
})
export class ResourceWorkspaceComponent {
  readonly resource = input.required<ResourceDefinition>();
  readonly detailTemplate = input<TemplateRef<{ $implicit: Row }> | null>(null);

  closeDetail(): void {
    this.close();
  }

  async refreshAfterDecision(message: string): Promise<void> {
    this.notice.set(message);
    this.close();
    this.page.set(0);
    await this.load();
  }
  private readonly api = inject(ApiService);
  private readonly injector = inject(Injector);
  private readonly editorPanel = viewChild<ElementRef<HTMLElement>>('editorPanel');
  private readonly detailPanel = viewChild('detailPanel', { read: ElementRef<HTMLElement> });
  protected readonly rows = signal<Row[]>([]);
  protected readonly selected = signal<Row | null>(null);
  protected readonly editing = signal(false);
  protected readonly creating = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly keyword = signal('');
  protected readonly status = signal('');
  protected readonly page = signal(0);
  protected readonly total = signal(0);
  private generation = 0;
  private detailGeneration = 0;

  constructor() {
    effect(() => {
      const resource = this.resource();
      untracked(() => {
        this.keyword.set('');
        this.status.set('');
        this.page.set(0);
        this.rows.set([]);
        this.total.set(0);
        this.notice.set('');
        this.close();
        void this.load(resource);
      });
    });
  }

  protected async load(resource = this.resource()): Promise<void> {
    const generation = ++this.generation;
    this.busy.set(true);
    this.error.set('');
    try {
      const path = resourceListPath(
        resource.path,
        !!resource.paged,
        this.page(),
        this.keyword(),
        this.status(),
      );
      const result = await this.api.get<Row[] | Page<Row>>(path);
      if (generation !== this.generation) return;
      this.rows.set(Array.isArray(result) ? result : result.items);
      this.total.set(Array.isArray(result) ? 1 : result.totalPages);
    } catch (error) {
      if (generation === this.generation) {
        this.rows.set([]);
        this.total.set(0);
        this.error.set(errorMessage(error));
      }
    } finally {
      if (generation === this.generation) this.busy.set(false);
    }
  }

  protected search(): void {
    this.page.set(0);
    void this.load();
  }

  protected move(offset: number): void {
    const next = this.page() + offset;
    if (next < 0 || next >= this.total() || this.busy()) return;
    this.page.set(next);
    void this.load();
  }

  protected async open(row: Row): Promise<void> {
    this.close();
    const generation = ++this.detailGeneration;
    const resource = this.resource();
    this.error.set('');
    this.busy.set(true);
    try {
      const detail = resource.detail
        ? await this.api.get<Row>(this.basePath(resource) + '/' + row.id)
        : row;
      if (generation === this.detailGeneration) {
        this.selected.set(detail);
        this.revealPanel('detail');
      }
    } catch (error) {
      if (generation === this.detailGeneration) this.error.set(errorMessage(error));
    } finally {
      if (generation === this.detailGeneration) this.busy.set(false);
    }
  }

  protected create(): void {
    this.close();
    this.creating.set(true);
    this.revealPanel('editor');
  }

  protected startEdit(): void {
    this.editing.set(true);
    this.revealPanel('editor');
  }

  private revealPanel(panel: 'editor' | 'detail'): void {
    afterNextRender(
      () => {
        const element = (panel === 'editor' ? this.editorPanel() : this.detailPanel())
          ?.nativeElement;
        element?.focus({ preventScroll: true });
        element?.scrollIntoView({ block: 'start' });
      },
      { injector: this.injector },
    );
  }

  protected cancelEdit(): void {
    this.creating.set(false);
    this.editing.set(false);
  }

  protected close(): void {
    ++this.detailGeneration;
    this.selected.set(null);
    this.cancelEdit();
  }

  protected async save(body: Record<string, unknown>): Promise<void> {
    const resource = this.resource();
    if (resource.readOnly || !resource.fields || this.busy()) return;
    const id = this.selected()?.id;
    if (this.creating()) {
      await this.mutate('POST', this.basePath(resource), body);
    } else if (this.editing() && id) {
      await this.mutate('PUT', this.basePath(resource) + '/' + id, body);
    }
  }

  protected async act(action: ResourceAction, reason: string): Promise<void> {
    const row = this.selected();
    if (!row || this.busy()) return;
    if (action.reason && !reason.trim()) {
      this.error.set('Enter a rejection reason.');
      return;
    }
    if (!confirm(action.label + '?')) return;
    await this.mutate(
      action.method,
      action.path.replace(':id', row.id),
      action.reason ? { reason } : null,
    );
  }

  private basePath(resource: ResourceDefinition): string {
    return resource.createPath || resource.path;
  }

  private async mutate(method: string, path: string, body: unknown): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    const resource = this.resource();
    try {
      await this.api.send(method, path, body);
      if (resource !== this.resource()) return;
      this.notice.set('Operation completed.');
      this.close();
      await this.load(resource);
    } catch (error) {
      if (resource === this.resource()) this.error.set(errorMessage(error));
    } finally {
      if (resource === this.resource()) this.busy.set(false);
    }
  }
}
