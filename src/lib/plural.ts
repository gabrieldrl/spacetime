const plurals = new Intl.PluralRules("en-GB");
const lists = new Intl.ListFormat("en-GB", { type: "conjunction" });

/** "1 line" or "2 lines", by the language's plural rules. */
export function count(n: number, forms: { one: string; other: string }) {
  return `${n} ${plurals.select(n) === "one" ? forms.one : forms.other}`;
}

/** "a, b and c". */
export const listOf = (items: string[]) => lists.format(items);

export const NOUNS = {
  frame: { one: "frame", other: "frames" },
  event: { one: "event", other: "events" },
  line: { one: "line", other: "lines" },
  measurement: { one: "measurement", other: "measurements" },
};
