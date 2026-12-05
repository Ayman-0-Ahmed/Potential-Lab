// Set this to your academy's UTC offset. Examples: '+05:30' or '-04:00'.
export const ACADEMY_UTC_OFFSET = '+00:00';

// Turns a datetime-local value like '2026-11-05T14:30' into a UTC ISO string.
export function localToIso(value: string): string | null {
    if (!value) return null;
    const d = new Date(`${value}:00${ACADEMY_UTC_OFFSET}`);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
