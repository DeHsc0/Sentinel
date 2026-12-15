import type { SentinelApi } from "./types";
import { realApi } from "./real";
import { mockApi } from "./mock";

export const API_MODE = process.env.NEXT_PUBLIC_SENTINEL_API_MODE === "mock" ? "mock" : "real";

const mode = API_MODE;

export const api: SentinelApi = mode === "mock" ? mockApi : {
  ...realApi,
  deleteConversation: wrap(realApi.deleteConversation, mockApi.deleteConversation),
  renameConversation: wrap(realApi.renameConversation, mockApi.renameConversation),
  pinConversation: wrap(realApi.pinConversation, mockApi.pinConversation),
  listAlerts: async () => {
    try {
      return await realApi.listAlerts();
    } catch {
      return await mockApi.listAlerts();
    }
  },
  telegramStatus: async () => {
    try {
      return await realApi.telegramStatus();
    } catch {
      return await mockApi.telegramStatus();
    }
  },
  telegramLinkToken: async () => {
    try {
      return await realApi.telegramLinkToken();
    } catch {
      return await mockApi.telegramLinkToken();
    }
  },
};

function wrap<A extends unknown[], R>(
  real: (...a: A) => Promise<R>,
  mock: (...a: A) => Promise<R>
): (...a: A) => Promise<R> {
  return async (...a: A) => {
    try {
      return await real(...a);
    } catch {
      return await mock(...a);
    }
  };
}
