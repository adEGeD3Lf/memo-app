export type Category = "schedule" | "buy" | "todo" | "memo" | "done";
export type Urgency = "now" | "soon" | "none";

export interface Item {
  id: string;
  rawText: string;
  category: Category;
  urgency: Urgency;
  priority: number;
}

const DONE_KEYWORDS = ["済"];
const SCHEDULE_KEYWORDS = ["予定"];
const BUY_KEYWORDS = ["買う", "かう"];
const TODO_KEYWORDS = ["やる"];

const URGENCY_KEYWORDS: { value: Urgency; keyword: string }[] = [
  { value: "now", keyword: "すぐ" },
  { value: "soon", keyword: "早めに" },
];

export function classify(text: string): Category {
  if (DONE_KEYWORDS.some((k) => text.includes(k))) return "done";
  if (SCHEDULE_KEYWORDS.some((k) => text.includes(k))) return "schedule";
  if (BUY_KEYWORDS.some((k) => text.includes(k))) return "buy";
  if (TODO_KEYWORDS.some((k) => text.includes(k))) return "todo";
  return "memo";
}

/** 「買う」「やる」区分の項目についてのみ意味を持つ、対応タイミング（すぐ/早めに/時なし） */
export function classifyUrgency(text: string): Urgency {
  for (const { value, keyword } of URGENCY_KEYWORDS) {
    if (text.includes(keyword)) return value;
  }
  return "none";
}

/** タイトルの後に付けた「★」の数を優先度として扱う。多いほど優先度が高い */
export function classifyPriority(text: string): number {
  return (text.match(/★/g) ?? []).length;
}

/** 空行（空白のみの行を含む）で項目を区切ってパースする */
export function parseMasterText(text: string): Item[] {
  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  return blocks.map((rawText, index) => ({
    id: String(index),
    rawText,
    category: classify(rawText),
    urgency: classifyUrgency(rawText),
    priority: classifyPriority(rawText),
  }));
}

/** 項目順を保ったまま、空行区切りでマスターテキストへ再構成する */
export function serializeItems(items: Item[]): string {
  return items.map((item) => item.rawText).join("\n\n") + "\n";
}

// 先頭の「タイミング＋区分」または「済」「予定」を、間の区切り文字（全角/半角スペース等）
// の有無に関わらず取り除くための正規表現。例: "早めに買う" "早めに 買う" "早め買う" いずれも対象。
const LEADING_KEYWORD_PATTERN =
  /^(?:(?:すぐ|早め(?:に)?)[\s　]*(?:買う|かう|やる)|買う|かう|やる|済|予定)[\s　]*/;

/** rawText先頭にある既存の区分・タイミングキーワードを取り除く */
function stripLeadingKeyword(text: string): string {
  let result = text.trimStart();
  let changed = true;
  while (changed) {
    changed = false;
    const stripped = result.replace(LEADING_KEYWORD_PATTERN, "");
    if (stripped !== result) {
      result = stripped;
      changed = true;
    }
  }
  return result;
}

/** カードに表示する、区分・タイミングキーワード・★を取り除いた本文 */
export function getDisplayText(item: Item): string {
  const withoutStars = item.rawText.replace(/★+/g, "").trim();
  return stripLeadingKeyword(withoutStars);
}

const CATEGORY_KEYWORD: Record<Exclude<Category, "memo" | "done" | "schedule">, string> = {
  buy: "買う",
  todo: "やる",
};

const URGENCY_PREFIX: Record<Urgency, string> = {
  now: "すぐ",
  soon: "早めに",
  none: "",
};

function buildKeyword(
  category: Exclude<Category, "memo" | "done" | "schedule">,
  urgency: Urgency
): string {
  return `${URGENCY_PREFIX[urgency]}${CATEGORY_KEYWORD[category]}`;
}

/**
 * 項目の区分を変更する。
 * - done化: 既存文言を残したまま先頭に「済」を追加するだけ
 * - それ以外: 既存のキーワードを取り除いてから、タイミングを維持しつつ新区分のキーワードを付与
 */
export function updateItemCategory(item: Item, newCategory: Category): Item {
  if (newCategory === "done") {
    if (item.category === "done") return item;
    const rawText = `済　${item.rawText}`;
    return {
      ...item,
      rawText,
      category: "done",
      urgency: "none",
      priority: classifyPriority(rawText),
    };
  }

  const stripped = stripLeadingKeyword(item.rawText);
  const urgency =
    item.category === "buy" || item.category === "todo" ? item.urgency : "none";

  let rawText: string;
  if (newCategory === "memo") {
    rawText = stripped;
  } else if (newCategory === "schedule") {
    rawText = `予定　${stripped}`;
  } else {
    rawText = `${buildKeyword(newCategory, urgency)}　${stripped}`;
  }

  return {
    ...item,
    rawText,
    category: classify(rawText),
    urgency: classifyUrgency(rawText),
    priority: classifyPriority(rawText),
  };
}

/** 「買う」「やる」区分の項目のタイミング（すぐ/早めに/時なし）を変更する */
export function updateItemUrgency(item: Item, newUrgency: Urgency): Item {
  if (item.category !== "buy" && item.category !== "todo") return item;

  const stripped = stripLeadingKeyword(item.rawText);
  const rawText = `${buildKeyword(item.category, newUrgency)}　${stripped}`;

  return {
    ...item,
    rawText,
    urgency: newUrgency,
    category: classify(rawText),
    priority: classifyPriority(rawText),
  };
}

/** 優先度（★の数）を変更する */
export function updateItemPriority(item: Item, newPriority: number): Item {
  const withoutStars = item.rawText.replace(/★+/g, "").trimEnd();
  const rawText =
    newPriority > 0
      ? `${withoutStars}　${"★".repeat(newPriority)}`
      : withoutStars;

  return {
    ...item,
    rawText,
    category: classify(rawText),
    urgency: classifyUrgency(rawText),
    priority: classifyPriority(rawText),
  };
}

/** 指定した区分・タイミングの新規項目を作成する */
export function createItem(
  category: Category,
  urgency: Urgency,
  bodyText: string
): Item {
  let rawText: string;
  if (category === "memo") {
    rawText = bodyText;
  } else if (category === "done") {
    rawText = `済　${bodyText}`;
  } else if (category === "schedule") {
    rawText = `予定　${bodyText}`;
  } else {
    rawText = `${buildKeyword(category, urgency)}　${bodyText}`;
  }

  return {
    id: crypto.randomUUID(),
    rawText,
    category: classify(rawText),
    urgency: classifyUrgency(rawText),
    priority: classifyPriority(rawText),
  };
}

/** 本文の末尾に、既存の優先度（★）を付け直す */
function withPriority(bodyText: string, priority: number): string {
  return priority > 0 ? `${bodyText}　${"★".repeat(priority)}` : bodyText;
}

/** カードの本文編集を反映し、区分・タイミング・優先度は維持したまま本文だけ差し替える */
export function updateItemText(item: Item, newBodyText: string): Item {
  const body = withPriority(newBodyText, item.priority);

  if (item.category === "memo") {
    const rawText = body;
    return {
      ...item,
      rawText,
      category: classify(rawText),
      urgency: classifyUrgency(rawText),
      priority: classifyPriority(rawText),
    };
  }

  if (item.category === "done") {
    const rawText = `済　${body}`;
    return {
      ...item,
      rawText,
      category: "done",
      urgency: "none",
      priority: classifyPriority(rawText),
    };
  }

  if (item.category === "schedule") {
    const rawText = `予定　${body}`;
    return {
      ...item,
      rawText,
      category: classify(rawText),
      urgency: "none",
      priority: classifyPriority(rawText),
    };
  }

  const rawText = `${buildKeyword(item.category, item.urgency)}　${body}`;
  return {
    ...item,
    rawText,
    category: classify(rawText),
    urgency: classifyUrgency(rawText),
    priority: classifyPriority(rawText),
  };
}
