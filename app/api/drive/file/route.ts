import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getFileContent, updateFileContent } from "@/lib/googleDrive";
import { parseMasterText, serializeItems, type Item } from "@/lib/parser";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const fileId = req.nextUrl.searchParams.get("fileId");
  if (!fileId) {
    return NextResponse.json({ error: "fileId is required" }, { status: 400 });
  }

  try {
    const content = await getFileContent(session.accessToken, fileId);
    const items = parseMasterText(content);
    return NextResponse.json({ items });
  } catch (err) {
    return NextResponse.json(
      { error: "failed to read file", detail: String(err) },
      { status: 502 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const body = await req.json();
  const fileId: string | undefined = body.fileId;
  const items: Item[] | undefined = body.items;

  if (!fileId || !items) {
    return NextResponse.json(
      { error: "fileId and items are required" },
      { status: 400 }
    );
  }

  try {
    const content = serializeItems(items);
    await updateFileContent(session.accessToken, fileId, content);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: "failed to update file", detail: String(err) },
      { status: 502 }
    );
  }
}
