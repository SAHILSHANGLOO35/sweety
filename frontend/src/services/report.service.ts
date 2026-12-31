import { api } from "./api";

export const reportService = {
  getMonthly: async () => {
    const { data } = await api.get<{ report: Report }>("/reports/monthly");
    return data.report;
  },

  getPreviousMonth: async () => {
    const { data } = await api.get<{ report: Report }>(
      "/reports/previous-month",
    );

    return data.report;
  },

  getDaily: async (date: string) => {
    const { data } = await api.get<{ date: string; report: Report }>(
      "/reports/daily",
      { params: { date } },
    );

    return data.report;
  },
};
