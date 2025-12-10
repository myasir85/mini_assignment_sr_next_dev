// src/lib/dashboard.api.ts
import apiClient from "@/lib/api-client";

export interface DashboardStats {
  totalRevenue: number;
  totalInvoices: number;
  totalClients: number;
  pendingQuotations: number;
  quotationStatus: {
    paid: number;
    pending: number;
  };
  monthlyRevenue: {
    month: string;
    revenue: number;
  }[];
}

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get("/dashboard/stats");
    return response.data;
  },
};
