import type { SiteAssessment, NewSiteAssessment, SiteAssessmentChanges } from './site-assessment.entity.ts';
import type { Snapshottable } from '../orchestration/intake.transaction.ts';
import type { ISiteAssessmentRepository } from './site-assessment.repository.interface.ts';

export class InMemorySiteAssessmentRepository implements ISiteAssessmentRepository, Snapshottable {
  private rows = new Map<number, SiteAssessment>();
  private nextId = 1;

  async findById(id: number): Promise<SiteAssessment | null> {
    return this.rows.get(id) ?? null;
  }

  async list(): Promise<SiteAssessment[]> {
    return [...this.rows.values()];
  }

  async create(input: NewSiteAssessment): Promise<SiteAssessment> {
    const row: SiteAssessment = {
      id: this.nextId++,
      createdAt: new Date(),
      customerName: input.customerName,
      siteName: input.siteName,
      assessedBy: input.assessedBy,
    };
    this.rows.set(row.id, row);
    return row;
  }

  async update(id: number, changes: SiteAssessmentChanges): Promise<SiteAssessment> {
    const row = this.rows.get(id);
    if (!row) throw new Error(`site assessment ${id} not found`);
    const updated = { ...row, ...pick(changes, 'customerName', 'siteName') };
    this.rows.set(id, updated);
    return updated;
  }

  async delete(id: number): Promise<void> {
    this.rows.delete(id);
  }

  snapshot(): unknown {
    return { rows: new Map(this.rows), nextId: this.nextId };
  }

  restore(state: unknown): void {
    const s = state as { rows: Map<number, SiteAssessment>; nextId: number };
    this.rows = new Map(s.rows);
    this.nextId = s.nextId;
  }
}

function pick<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Partial<T> {
  const out: Partial<T> = {};
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out;
}
