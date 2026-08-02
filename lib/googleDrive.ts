import { google } from "googleapis";

function driveClient(accessToken: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  return google.drive({ version: "v3", auth });
}

export async function getFileContent(
  accessToken: string,
  fileId: string
): Promise<string> {
  const drive = driveClient(accessToken);
  const res = await drive.files.get(
    { fileId, alt: "media", supportsAllDrives: true },
    { responseType: "text" }
  );
  return res.data as unknown as string;
}

export async function updateFileContent(
  accessToken: string,
  fileId: string,
  content: string
): Promise<void> {
  const drive = driveClient(accessToken);
  await drive.files.update({
    fileId,
    supportsAllDrives: true,
    media: {
      mimeType: "text/plain",
      body: content,
    },
  });
}
