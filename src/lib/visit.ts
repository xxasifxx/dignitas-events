/**
 * A visit enquiry is its own request. It never reads from or writes to an
 * event plan; it only prepares a desk message.
 */
export interface VisitEnquiry {
  venueName: string;
  datePreference?: string;
  partySize?: number;
  occasion?: string;
}

export function visitEnquiryMessage(e: VisitEnquiry): string {
  const lines = [`Visit enquiry: ${e.venueName}`];
  if (e.datePreference) lines.push(`Preferred visit date: ${e.datePreference}`);
  if (e.partySize) lines.push(`Visiting party: ${e.partySize}`);
  if (e.occasion) lines.push(`Occasion: ${e.occasion}`);
  lines.push("", "I would like to visit the venue. This is not an event booking.");
  return lines.join("\n");
}
