const DEFAULT_TIMEZONE = 'Africa/Maseru';

function getTimeZone() {
  return process.env.APP_TIMEZONE ?? DEFAULT_TIMEZONE;
}

function pad(value: number) {
  return value.toString().padStart(2, '0');
}

function getZonedParts(date: Date) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: getTimeZone(),
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? '';

  return {
    year: pick('year'),
    month: pick('month'),
    day: pick('day'),
    hour: pick('hour'),
    minute: pick('minute'),
    second: pick('second'),
  };
}

export function zonedNow() {
  return new Date();
}

export function zonedTimestamp(date = zonedNow()) {
  const { year, month, day, hour, minute, second } = getZonedParts(date);
  const zonedDate = new Date(date.toLocaleString('en-US', { timeZone: getTimeZone() }));
  const offsetMinutes = Math.round((zonedDate.getTime() - date.getTime()) / 60000);
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absoluteMinutes = Math.abs(offsetMinutes);
  const offsetHours = pad(Math.floor(absoluteMinutes / 60));
  const offsetRemainderMinutes = pad(absoluteMinutes % 60);

  return `${year}-${month}-${day}T${hour}:${minute}:${second}${sign}${offsetHours}:${offsetRemainderMinutes}`;
}

export function businessDate(date = zonedNow()) {
  const { year, month, day } = getZonedParts(date);
  return `${year}${month}${day}`;
}

export function timeZoneName() {
  return getTimeZone();
}
