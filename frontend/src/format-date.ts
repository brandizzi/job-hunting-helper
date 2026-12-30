const FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });

/** Shows a moment from the API as a day in the user's time zone: 6 Jan 2027. */
export function formatDate(moment: string): string {
  return FORMAT.format(new Date(moment));
}
