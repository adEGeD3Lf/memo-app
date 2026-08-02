import { describe, expect, it } from "vitest";
import {
  classify,
  classifyUrgency,
  getDisplayText,
  parseMasterText,
  serializeItems,
  updateItemCategory,
  updateItemText,
  updateItemUrgency,
} from "./parser";

describe("classify", () => {
  it("すぐ買う系を買い物に分類する", () => {
    expect(classify("すぐ買う　ビニール袋")).toBe("buy");
    expect(classify("すぐ買う ビニール袋")).toBe("buy");
    expect(classify("ビニール袋をすぐ買う")).toBe("buy");
    expect(classify("すぐかう　牛乳")).toBe("buy");
    expect(classify("かう　牛乳")).toBe("buy");
  });

  it("やる系をやることに分類する", () => {
    expect(classify("すぐやる　連絡")).toBe("todo");
    expect(classify("やる　連絡")).toBe("todo");
  });

  it("済を含む項目は済に分類する（買う/やるより優先）", () => {
    expect(classify("済　買う　ビニール袋")).toBe("done");
    expect(classify("済　やる　連絡")).toBe("done");
  });

  it("キーワードがなければメモに分類する", () => {
    expect(classify("今日は天気が良かった")).toBe("memo");
  });
});

describe("classifyUrgency", () => {
  it("すぐ系はnow", () => {
    expect(classifyUrgency("すぐ買う　ビニール袋")).toBe("now");
    expect(classifyUrgency("すぐやる　メモアプリを作る")).toBe("now");
  });

  it("早めに系はsoon", () => {
    expect(classifyUrgency("早めに買う　靴")).toBe("soon");
    expect(classifyUrgency("早めにやる　ＳＵＮＯ曲をアップロード")).toBe("soon");
  });

  it("タイミング指定がなければnone", () => {
    expect(classifyUrgency("やる　出品の準備")).toBe("none");
  });
});

describe("getDisplayText / updateItemText / updateItemUrgency", () => {
  it("表示用テキストはキーワードを取り除いたもの", () => {
    const item = parseMasterText("早めに買う　靴")[0];
    expect(getDisplayText(item)).toBe("靴");
  });

  it("本文編集は区分・タイミングのキーワードを維持する", () => {
    const item = parseMasterText("早めに買う　靴")[0];
    const updated = updateItemText(item, "防水靴");
    expect(updated.rawText).toBe("早めに買う　防水靴");
    expect(updated.category).toBe("buy");
    expect(updated.urgency).toBe("soon");
  });

  it("タイミング変更で区分は保ったままキーワードが差し替わる", () => {
    const item = parseMasterText("すぐ買う　単４電池")[0];
    const updated = updateItemUrgency(item, "soon");
    expect(updated.rawText).toBe("早めに買う　単４電池");
    expect(updated.category).toBe("buy");
    expect(updated.urgency).toBe("soon");
  });
});

describe("parseMasterText / serializeItems", () => {
  const text = `すぐ買う　ビニール袋

やる　連絡する

今日は天気が良かった
`;

  it("空行区切りで項目に分割する", () => {
    const items = parseMasterText(text);
    expect(items).toHaveLength(3);
    expect(items[0].category).toBe("buy");
    expect(items[1].category).toBe("todo");
    expect(items[2].category).toBe("memo");
  });

  it("複数行の項目もひとつの項目として扱う", () => {
    const multi = "やる\n連絡する\n電話で";
    const items = parseMasterText(multi);
    expect(items).toHaveLength(1);
    expect(items[0].rawText).toBe(multi);
  });

  it("パースしてシリアライズすると内容が保持される（往復変換）", () => {
    const items = parseMasterText(text);
    const roundTripped = parseMasterText(serializeItems(items));
    expect(roundTripped.map((i) => i.rawText)).toEqual(
      items.map((i) => i.rawText)
    );
  });
});

describe("updateItemCategory", () => {
  it("済化は既存文言を残したまま先頭に「済」を追加する", () => {
    const item = {
      id: "0",
      rawText: "買う　ビニール袋",
      category: "buy" as const,
      urgency: "none" as const,
    };
    const updated = updateItemCategory(item, "done");
    expect(updated.rawText).toBe("済　買う　ビニール袋");
    expect(updated.category).toBe("done");
  });

  it("区分変更時は既存キーワードを取り除いて新キーワードを付与する", () => {
    const item = {
      id: "0",
      rawText: "買う　牛乳",
      category: "buy" as const,
      urgency: "none" as const,
    };
    const updated = updateItemCategory(item, "todo");
    expect(updated.rawText).toBe("やる　牛乳");
    expect(updated.category).toBe("todo");
  });

  it("memoへの変更はキーワードを取り除くだけ", () => {
    const item = {
      id: "0",
      rawText: "やる　連絡する",
      category: "todo" as const,
      urgency: "none" as const,
    };
    const updated = updateItemCategory(item, "memo");
    expect(updated.rawText).toBe("連絡する");
    expect(updated.category).toBe("memo");
  });
});
