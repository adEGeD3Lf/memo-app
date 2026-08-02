"use client";

import { useEffect, useState } from "react";

interface PickerDoc {
  id: string;
  name: string;
}

interface PickerCallbackData {
  action: string;
  docs: PickerDoc[];
}

interface PickerInstance {
  setVisible: (visible: boolean) => void;
}

interface PickerView {
  setMimeTypes: (mimeTypes: string) => PickerView;
  setSelectFolderEnabled: (enabled: boolean) => PickerView;
  setIncludeFolders: (include: boolean) => PickerView;
  setEnableDrives: (enable: boolean) => PickerView;
}

interface PickerBuilder {
  addView: (view: PickerView) => PickerBuilder;
  setOAuthToken: (token: string) => PickerBuilder;
  setDeveloperKey: (key: string) => PickerBuilder;
  setAppId: (appId: string) => PickerBuilder;
  setCallback: (cb: (data: PickerCallbackData) => void) => PickerBuilder;
  enableFeature: (feature: string) => PickerBuilder;
  build: () => PickerInstance;
}

interface GooglePickerNamespace {
  DocsView: new (viewId: string) => PickerView;
  ViewId: { DOCS: string };
  Action: { PICKED: string };
  Feature: { SUPPORT_DRIVES: string };
  PickerBuilder: new () => PickerBuilder;
}

declare global {
  interface Window {
    gapi: {
      load: (api: string, callback: () => void) => void;
    };
    google: {
      picker: GooglePickerNamespace;
    };
  }
}

interface Props {
  accessToken: string;
  onPicked: (fileId: string, fileName: string) => void;
}

export default function FilePicker({ accessToken, onPicked }: Props) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const gapiScript = document.createElement("script");
    gapiScript.src = "https://apis.google.com/js/api.js";
    gapiScript.onload = () => {
      window.gapi.load("picker", () => setReady(true));
    };
    document.body.appendChild(gapiScript);
    return () => {
      document.body.removeChild(gapiScript);
    };
  }, []);

  const openPicker = () => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
      if (!apiKey) {
        alert("NEXT_PUBLIC_GOOGLE_API_KEY が設定されていません");
        return;
      }

      const { picker } = window.google;

      const view = new picker.DocsView(picker.ViewId.DOCS)
        .setMimeTypes("text/plain")
        .setSelectFolderEnabled(false);

      const instance = new picker.PickerBuilder()
        .addView(view)
        .setOAuthToken(accessToken)
        .setDeveloperKey(apiKey)
        .setAppId("58244904365")
        .setCallback((data) => {
          if (data.action === picker.Action.PICKED) {
            const file = data.docs[0];
            onPicked(file.id, file.name);
          }
        })
        .build();

      instance.setVisible(true);
    } catch (e) {
      alert("Picker起動エラー: " + String(e));
    }
  };

  return (
    <button
      onClick={openPicker}
      disabled={!ready}
      className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
    >
      {ready ? "マスターファイルを選択" : "読み込み中..."}
    </button>
  );
}
