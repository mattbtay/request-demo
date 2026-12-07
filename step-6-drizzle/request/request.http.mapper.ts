import type { NewRequest, Request } from './request.entity.ts';

// Body in: whatever the client sent, narrowed to the fields a new request has.
export const fromBody = (body: unknown): NewRequest => {
  const b = (body ?? {}) as Record<string, unknown>;
  return { customerName: String(b.customerName ?? ''), projectName: String(b.projectName ?? '') };
};

// Entity out: the JSON shape the client receives. Identical today; the hook for when it is not.
export const toJson = (r: Request) => ({ id: r.id, customerName: r.customerName, projectName: r.projectName });
