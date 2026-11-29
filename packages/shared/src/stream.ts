/**
 * Akış hâlindeki (yarım) JSON metninden, "recipes" dizisinde tamamlanmış tarif nesnelerini çıkarır.
 * Böylece ilk tarif yazılır yazılmaz ekranda gösterilebilir, üçünün bitmesi beklenmez.
 */
export function extractCompletedRecipes(text: string): unknown[] {
  const key = text.indexOf('"recipes"');
  if (key < 0) return [];
  const open = text.indexOf("[", key);
  if (open < 0) return [];
  const out: unknown[] = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;
  for (let i = open + 1; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && start >= 0) {
        try {
          out.push(JSON.parse(text.slice(start, i + 1)));
        } catch {
          /* bozuk nesneyi atla */
        }
        start = -1;
      }
    } else if (ch === "]" && depth === 0) break;
  }
  return out;
}
