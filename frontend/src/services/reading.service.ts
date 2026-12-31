import type { Reading, ReadingInput } from "../types/reading";
import { api } from "./api";

export const readingService = {
  getAll: async () => {
    const { data } = await api.get<{ readings: Reading[] }>("/readings");
    return data.readings;
  },

  create: async (payload: ReadingInput) => {
    const { data } = await api.post<{ message: string; reading: Reading }>(
      "/readings",
      payload,
    );

    return data.reading;
  },

  update: async (id: string, payload: ReadingInput) => {
    const { data } = await api.patch(`/readings/${id}`, payload);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/readings/${id}`);
    return data;
  },
};
