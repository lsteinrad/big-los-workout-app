export function weekdayReminderCalendar(createdAt: Date): string {
  const timestamp = createdAt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Big Lo\'s Workout//Weekday reminders//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:weekday-workout-20261201@big-los-workout',
    `DTSTAMP:${timestamp}`,
    'DTSTART:20261201T100000',
    'DTEND:20261201T103000',
    'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;UNTIL=20270101T100000',
    'SUMMARY:Big Lo\'s workout',
    'DESCRIPTION:Open Big Lo\'s Workout and prepare for today\'s session.',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Your workout starts in 30 minutes.',
    'TRIGGER:-PT30M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
