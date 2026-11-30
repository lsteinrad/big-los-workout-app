import { describe, expect, it } from 'vitest';
import { weekdayReminderCalendar } from '../src/reminders';

describe('weekday calendar reminders', () => {
  it('creates a local 10 a.m. weekday event through January 1 with a 30-minute alert', () => {
    const calendar = weekdayReminderCalendar(new Date('2026-11-30T12:34:56Z'));
    expect(calendar).toContain('\r\nDTSTAMP:20261130T123456Z\r\n');
    expect(calendar).toContain('\r\nDTSTART:20261201T100000\r\nDTEND:20261201T103000\r\n');
    expect(calendar).toContain('\r\nRRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;UNTIL=20270101T100000\r\n');
    expect(calendar).toContain('\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\n');
    expect(calendar).toContain('\r\nTRIGGER:-PT30M\r\n');
    expect(calendar.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });
});
