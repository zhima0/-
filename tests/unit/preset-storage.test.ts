import test from "node:test";
import assert from "node:assert/strict";

import {
  PRESET_STORAGE_KEY,
  loadRuntimePresetsFromStorage,
  saveRuntimePresetsToStorage
} from "../../src/lib/config/storage.ts";

type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

function withMockWindowStorage(run: (storage: StorageLike) => void) {
  const bucket = new Map<string, string>();
  const storage: StorageLike = {
    getItem(key) {
      return bucket.has(key) ? bucket.get(key)! : null;
    },
    setItem(key, value) {
      bucket.set(key, value);
    }
  };

  const previousWindow = (globalThis as unknown as { window?: { localStorage: StorageLike } }).window;
  (globalThis as unknown as { window?: { localStorage: StorageLike } }).window = {
    localStorage: storage
  };

  try {
    run(storage);
  } finally {
    if (previousWindow) {
      (globalThis as unknown as { window?: { localStorage: StorageLike } }).window =
        previousWindow;
    } else {
      delete (globalThis as unknown as { window?: { localStorage: StorageLike } }).window;
    }
  }
}

test("preset storage saves and loads presets from localStorage", () => {
  withMockWindowStorage((storage) => {
    saveRuntimePresetsToStorage([
      {
        name: "contest-online-a",
        config: { mode: "online", chatProvider: "deepseek" },
        updatedAt: "2026-02-24T00:00:00.000Z"
      }
    ]);

    const raw = storage.getItem(PRESET_STORAGE_KEY);
    assert.equal(typeof raw, "string");

    const loaded = loadRuntimePresetsFromStorage();
    assert.equal(loaded.length, 1);
    assert.equal(loaded[0]?.name, "contest-online-a");
    assert.equal(loaded[0]?.config.chatProvider, "deepseek");
  });
});
