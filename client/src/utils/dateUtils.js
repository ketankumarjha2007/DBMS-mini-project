/**
 * Centralized Date & Time Formatting Utilities for campusEvents
 * Formats dates consistently across all student, coordinator, and admin views.
 */

/**
 * Format a date string or object to standard readable date (e.g. "15 Dec 2026")
 * @param {string|Date} dateInput
 * @returns {string}
 */
export function formatDate(dateInput) {
  if (!dateInput) return '—';
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }); // e.g. "15 Dec 2026"
  } catch {
    return String(dateInput);
  }
}

/**
 * Format a date string to full formal date (e.g. "Monday, 15 December 2026")
 * @param {string|Date} dateInput
 * @returns {string}
 */
export function formatFullDate(dateInput) {
  if (!dateInput) return '—';
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    return d.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }); // e.g. "Mon, 15 Dec 2026"
  } catch {
    return String(dateInput);
  }
}

/**
 * Format time string (e.g. "09:30:00" -> "09:30 AM")
 * @param {string} timeStr
 * @returns {string}
 */
export function formatTime(timeStr) {
  if (!timeStr) return '';
  try {
    // If it's a full ISO or date string
    if (timeStr.includes('T')) {
      const d = new Date(timeStr);
      return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    }
    // If it's HH:MM:SS or HH:MM
    const parts = timeStr.split(':');
    if (parts.length >= 2) {
      const hours = parseInt(parts[0], 10);
      const minutes = parts[1];
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const formattedHours = hours % 12 || 12;
      const padHours = String(formattedHours).padStart(2, '0');
      return `${padHours}:${minutes} ${ampm}`;
    }
    return timeStr;
  } catch {
    return timeStr;
  }
}

/**
 * Format time range (e.g. "09:30:00", "17:30:00" -> "09:30 AM - 05:30 PM")
 * @param {string} startTime
 * @param {string} endTime
 * @returns {string}
 */
export function formatTimeRange(startTime, endTime) {
  if (!startTime) return '';
  const start = formatTime(startTime);
  if (!endTime) return start;
  const end = formatTime(endTime);
  return `${start} - ${end}`;
}

/**
 * Format date & time together (e.g. "15 Dec 2026 • 09:30 AM")
 * @param {string|Date} dateInput
 * @param {string} timeStr
 * @returns {string}
 */
export function formatDateTime(dateInput, timeStr) {
  const d = formatDate(dateInput);
  if (!timeStr) return d;
  const t = formatTime(timeStr);
  return `${d} • ${t}`;
}
