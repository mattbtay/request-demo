import type { Request, NewRequest, RequestChanges } from './request.entity.ts';
import type { Snapshottable } from '../orchestration/intake.transaction.ts';
import type { IRequestRepository } from './request.repository.interface.ts';

// A Map standing in for the requests table. One row per id.
export class InMemoryRequestRepository implements IRequestRepository, Snapshottable {
  private rows = new Map<number, Request>();
  private nextId = 1;

  async findById(id: number): Promise<Request | null> {
    return this.rows.get(id) ?? null;
  }

  async list(): Promise<Request[]> {
    return [...this.rows.values()];
  }

  async create(input: NewRequest): Promise<Request> {
    // Named columns, like an INSERT list: the store owns id and createdAt, and
    // anything extra on the input (a caller's id, a sibling's siteName) is dropped.
    const row: Request = {
      id: this.nextId++,
      createdAt: new Date(),
      customerName: input.customerName,
      projectName: input.projectName,
      createdBy: input.createdBy,
    };
    this.rows.set(row.id, row);
    return row;
  }

  async update(id: number, changes: RequestChanges): Promise<Request> {
    const row = this.rows.get(id);
    if (!row) throw new Error(`request ${id} not found`);
    const updated = { ...row, ...pick(changes, 'customerName', 'projectName') };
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
    const s = state as { rows: Map<number, Request>; nextId: number };
    this.rows = new Map(s.rows);
    this.nextId = s.nextId;
  }
}

// Copy only the named keys that are present, so an id or an unknown field in
// `changes` can never reach the row.
function pick<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Partial<T> {
  const out: Partial<T> = {};
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out;
}
