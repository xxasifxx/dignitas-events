export interface ConnectionHint { saveData?: boolean; effectiveType?: string }

export function prefersSmallImages(connection?: ConnectionHint): boolean {
  return connection?.saveData === true || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
}