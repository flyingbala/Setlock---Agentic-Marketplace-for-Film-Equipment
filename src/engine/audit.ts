/**
 * Audit log.
 * Append-only record of autonomous actions, escalations, human decisions, and
 * rollbacks. Each entry has an actor (coordinator, vendor, or human) and an
 * amount. Nothing in this module edits or deletes an existing row. Reset Demo
 * drops the saved demo state entirely; that is the one way the log is cleared.
 */
import type { Actor, AuditEvent } from '../domain/types';

export interface AuditDraft {
  actor: Actor;
  action: string;
  tone: 'emerald' | 'amber' | 'rose';
  summary: string;
  amount: number;
  /** Set when this event places an autonomous provisional hold. */
  holds?: boolean;
}

export function appendAudit(
  log: AuditEvent[],
  event: {
    time: string;
    dealTitle: string;
    actor: Actor;
    action: string;
    tone: 'emerald' | 'amber' | 'rose';
    summary: string;
    amount: number;
    committedAfter: number;
  }
): AuditEvent[] {
  const seq = log.length + 1;
  return [
    ...log,
    {
      id: `a${seq}`,
      seq,
      time: event.time,
      dealTitle: event.dealTitle,
      actor: event.actor,
      action: event.action,
      tone: event.tone,
      summary: event.summary,
      amount: Math.round(event.amount),
      committedAfter: Math.round(event.committedAfter)
    }
  ];
}
