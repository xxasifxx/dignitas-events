export interface ChecklistItem { timing: string; action: string; owner: string }

export function parseChecklist(text: string): ChecklistItem[] {
  return text.split("\n").flatMap((line) => {
    const match = line.trim().match(/^\[ \]\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+)$/);
    return match ? [{ timing: match[1].trim(), action: match[2].trim(), owner: match[3].trim() }] : [];
  });
}

export function checklistText(items: ChecklistItem[], checked: Set<number>) {
  return items.map((item, index) => `[${checked.has(index) ? "x" : " "}] ${item.timing} | ${item.action} | ${item.owner}`).join("\n");
}