type LogLevel = 'info' | 'warning' | 'error';

export function logEvent(level: LogLevel, message: string, fields: Record<string, unknown> = {}): void {
  const payload = JSON.stringify({ level, message, timestamp: new Date().toISOString(), ...fields });
  if (level === 'error') console.error(payload);
  else if (level === 'warning') console.warn(payload);
  else console.log(payload);
}
