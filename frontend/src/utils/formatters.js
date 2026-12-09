/**
 * Returns today's date (or the given Date's date) as "YYYY-MM-DD" in Asia/Kolkata (IST).
 */
export function getTodayISTDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

/**
 * Parses a Date or timestamp string, treating naive ISO/SQLite datetime strings
 * (without 'Z' or '+/-HH:MM' offset) as UTC.
 */
export function parseUTCDate(dateVal) {
  if (!dateVal) return null;
  if (dateVal instanceof Date) {
    return isNaN(dateVal.getTime()) ? null : dateVal;
  }

  const raw = String(dateVal).trim();
  if (!raw || raw === 'N/A' || raw === '--' || raw === 'null' || raw === 'None') {
    return null;
  }

  // Pure YYYY-MM-DD date string -> anchor to IST midnight so date does not shift
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const d = new Date(`${raw}T00:00:00+05:30`);
    return isNaN(d.getTime()) ? null : d;
  }

  // Naive datetime without timezone designator (e.g. "2026-11-24T06:53:17.985776" or "2026-11-24 06:53:17")
  const normalized = raw.includes(' ') && !raw.includes('T') ? raw.replace(' ', 'T') : raw;
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);
  const isoString = hasTimezone ? normalized : `${normalized}Z`;

  const parsed = new Date(isoString);
  return isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Formats time string or timestamp into India Standard Time (IST) 12-hour format with AM/PM.
 * Plain "HH:MM:SS" / "HH:MM" strings are formatted directly without timezone shifting
 * (their timezone resolution is handled by the backend).
 * Example inputs: "09:30:00", "18:45:15", "2026-10-22T09:30:00"
 * Example outputs: "09:30 AM", "06:45 PM"
 */
export function formatTime12Hour(timeVal) {
  if (!timeVal || timeVal === 'N/A' || timeVal === '--' || timeVal === 'null' || timeVal === 'None') {
    return '--';
  }

  // If already formatted with AM/PM e.g. "09:30 AM"
  if (typeof timeVal === 'string' && (timeVal.toUpperCase().includes('AM') || timeVal.toUpperCase().includes('PM'))) {
    return timeVal.trim();
  }

  try {
    // Plain "HH:MM:SS" or "HH:MM" (no date component) -> do not shift timezone on client
    if (typeof timeVal === 'string' && /^\d{1,2}:\d{2}(:\d{2})?$/.test(timeVal.trim())) {
      const parts = timeVal.trim().split(':');
      let hours = parseInt(parts[0], 10);
      const minutes = parts[1] || '00';
      if (isNaN(hours)) return timeVal;

      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // 0 hour becomes 12
      const strHours = hours < 10 ? `0${hours}` : `${hours}`;
      const strMinutes = minutes.padStart(2, '0').slice(0, 2);
      return `${strHours}:${strMinutes} ${ampm}`;
    }

    // ISO datetime string or Date object -> parse naive UTC as UTC, display in Asia/Kolkata
    const date = parseUTCDate(timeVal);
    if (date) {
      return date.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    }
  } catch (err) {
    console.error('Error formatting time to 12-hour AM/PM:', err);
  }

  return String(timeVal);
}

/**
 * Formats date into standard readable Indian format in Asia/Kolkata (e.g. "Oct 22, 2026").
 */
export function formatDateDisplay(dateVal) {
  if (!dateVal || dateVal === '--') return '--';
  try {
    const d = parseUTCDate(dateVal);
    if (d) {
      return d.toLocaleDateString('en-US', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
  } catch (e) {
    // ignore
  }
  return String(dateVal);
}

/**
 * Formats a UTC/ISO timestamp into full readable date & time in Asia/Kolkata (IST).
 */
export function formatDateTimeIST(dateVal) {
  if (!dateVal || dateVal === '--') return '--';
  try {
    const d = parseUTCDate(dateVal);
    if (d) {
      return d.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
    }
  } catch (e) {
    // ignore
  }
  return String(dateVal);
}
