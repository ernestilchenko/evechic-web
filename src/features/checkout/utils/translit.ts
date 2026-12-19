const MULTI: [RegExp, string][] = [
  [/shch/gi, "щ"],
  [/zh/gi, "ж"],
  [/kh/gi, "х"],
  [/ts/gi, "ц"],
  [/ch/gi, "ч"],
  [/sh/gi, "ш"],
  [/iia\b/gi, "ія"],
  [/ia\b/gi, "ія"],
  [/ia/gi, "я"],
  [/yu/gi, "ю"],
  [/iu/gi, "ю"],
  [/ya/gi, "я"],
  [/ye/gi, "є"],
  [/ie/gi, "є"],
  [/yi/gi, "ї"],
];

const SINGLE: Record<string, string> = {
  a: "а",
  b: "б",
  c: "ц",
  d: "д",
  e: "е",
  f: "ф",
  g: "г",
  h: "г",
  i: "і",
  j: "й",
  k: "к",
  l: "л",
  m: "м",
  n: "н",
  o: "о",
  p: "п",
  q: "к",
  r: "р",
  s: "с",
  t: "т",
  u: "у",
  v: "в",
  w: "в",
  x: "кс",
  y: "и",
  z: "з",
};

function matchCase(source: string, target: string) {
  return source[0] === source[0].toUpperCase() ? target[0].toUpperCase() + target.slice(1) : target;
}

export function latinToCyrillic(value: string) {
  if (!/[a-z]/i.test(value)) return value;
  let result = value;
  for (const [pattern, replacement] of MULTI) {
    result = result.replace(pattern, (match) => matchCase(match, replacement));
  }
  return result.replace(/[a-z]/gi, (letter) => matchCase(letter, SINGLE[letter.toLowerCase()]));
}
