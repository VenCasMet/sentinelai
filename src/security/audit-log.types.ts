export type AuditEventType = 'REQUEST_BLOCKED' | 'IP_BANNED' | 'BAN_REMOVED';

export interface AuditLogEntry {
  type: AuditEventType;
  ip: string;
  score?: number;
  reason: string;
  timestamp: number;
}
