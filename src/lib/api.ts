import axios from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000";

export const storageUrl = (path?: string | null) =>
  path ? `${BASE_URL}/storage/${path}` : null;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
});

// Function to get CSRF cookie for Sanctum SPA authentication
export const getCsrfCookie = async () => {
  await axios.get(`${BASE_URL}/sanctum/csrf-cookie`, {
    withCredentials: true,
  });
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Get XSRF token from cookie and add to header
    const xsrfToken = Cookies.get("XSRF-TOKEN");
    if (xsrfToken) {
      config.headers["X-XSRF-TOKEN"] = decodeURIComponent(xsrfToken);
    }
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error("API Request Error:", error);
    return Promise.reject(error);
  },
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(
      `API Response: ${response.status} ${response.config.url}`,
      response.data,
    );
    return response;
  },
  (error) => {
    console.error(
      "API Response Error:",
      error.response?.status,
      error.response?.data,
    );
    if (error.response?.status === 401) {
      Cookies.remove("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;

// Auth API
export const authApi = {
  login: async (data: { email: string; password: string }) => {
    await getCsrfCookie();
    return api.post("/auth/login", data);
  },
  register: async (data: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => {
    await getCsrfCookie();
    return api.post("/auth/register", data);
  },
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
  updateProfile: (data: FormData) => {
    data.append("_method", "PUT");
    return api.post("/auth/profile", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  uploadAvatar: (data: FormData) =>
    api.post("/auth/avatar", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteAvatar: () => api.delete("/auth/avatar"),
  changePassword: (data: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => api.put("/auth/password", data),
};

// QR Login API
export const qrLoginApi = {
  generate: async () => {
    await getCsrfCookie();
    return api.post("/qr-login/generate");
  },
  checkStatus: (token: string) =>
    api.get(`/qr-login/check-status?token=${token}`),
  verify: async (token: string) => {
    await getCsrfCookie();
    return api.post("/qr-login/verify", { token });
  },
  confirm: async (token: string) => {
    await getCsrfCookie();
    return api.post("/qr-login/confirm", { token });
  },
  scanLogin: async (token: string) => {
    await getCsrfCookie();
    return api.post("/qr-login/scan-login", { token });
  },
};

// Dashboard API
export const dashboardApi = {
  getStats: () => api.get("/dashboard"),
};

// Members API
export const membersApi = {
  getAll: (params?: any) => {
    console.log("API: Fetching all members with params:", params);
    return api.get("/members", { params });
  },
  getById: (id: number) => {
    console.log("API: Fetching member by id:", id);
    return api.get(`/members/${id}`);
  },
  create: (data: FormData) => {
    console.log(
      "API: Creating member with data:",
      Object.fromEntries(data.entries()),
    );
    return api.post("/members", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  update: (id: number, data: FormData) => {
    console.log(
      "API: Updating member:",
      id,
      Object.fromEntries(data.entries()),
    );
    // Add method spoofing for PUT with FormData
    data.append("_method", "PUT");
    return api.post(`/members/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  delete: (id: number) => {
    console.log("API: Deleting member:", id);
    return api.delete(`/members/${id}`);
  },
  getStatistics: () => {
    console.log("API: Fetching member statistics");
    return api.get("/members/statistics");
  },
  export: () => api.get("/members/export"),
  import: (data: FormData) =>
    api.post("/members/import", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

// Bills API
export const billsApi = {
  getAll: (params?: any) => api.get("/bills", { params }),
  getById: (id: number) => api.get(`/bills/${id}`),
  create: (data: any) => api.post("/bills", data),
  update: (id: number, data: any) => api.put(`/bills/${id}`, data),
  delete: (id: number) => api.delete(`/bills/${id}`),
  pay: (id: number, data: FormData) =>
    api.post(`/bills/${id}/pay`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getStatistics: (params?: any) => api.get("/bills/statistics", { params }),
  getOverdue: (params?: any) => api.get("/bills/overdue", { params }),
};

// Bill Types API
export const billTypesApi = {
  getAll: () => api.get("/bill-types"),
  getById: (id: number) => api.get(`/bill-types/${id}`),
  create: (data: any) => api.post("/bill-types", data),
  update: (id: number, data: any) => api.put(`/bill-types/${id}`, data),
  delete: (id: number) => api.delete(`/bill-types/${id}`),
};

// Cash Balance API
export const cashBalanceApi = {
  getAll: (params?: any) => api.get("/cash-balance", { params }),
  getById: (id: number) => api.get(`/cash-balance/${id}`),
  create: (data: FormData) =>
    api.post("/cash-balance", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: number, data: FormData) =>
    api.put(`/cash-balance/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id: number) => api.delete(`/cash-balance/${id}`),
  getSummary: (params?: any) => api.get("/cash-balance/summary", { params }),
  getCategories: () => api.get("/cash-balance/categories"),
};

// Withdrawals API
export const withdrawalsApi = {
  getAll: (params?: any) => api.get("/withdrawals", { params }),
  getById: (id: number) => api.get(`/withdrawals/${id}`),
  create: (data: any) => api.post("/withdrawals", data),
  getBalance: () => api.get("/withdrawals/balance"),
  approve: (id: number) => api.post(`/withdrawals/${id}/approve`),
  complete: (id: number, data: FormData) =>
    api.post(`/withdrawals/${id}/complete`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  reject: (id: number, data: { rejection_reason: string }) =>
    api.post(`/withdrawals/${id}/reject`, data),
  cancel: (id: number) => api.delete(`/withdrawals/${id}`),
};

// Bank Accounts API
export const bankAccountsApi = {
  getAll: () => api.get("/bank-accounts"),
  getById: (id: number) => api.get(`/bank-accounts/${id}`),
  create: (data: any) => api.post("/bank-accounts", data),
  update: (id: number, data: any) => api.put(`/bank-accounts/${id}`, data),
  delete: (id: number) => api.delete(`/bank-accounts/${id}`),
  setPrimary: (id: number) => api.post(`/bank-accounts/${id}/set-primary`),
};

// News API
export const newsApi = {
  getAll: (params?: any) => api.get("/news", { params }),
  getBySlug: (slug: string) => api.get(`/news/${slug}`),
  create: (data: FormData) =>
    api.post("/news", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: number, data: FormData) => {
    data.append("_method", "PUT");
    return api.post(`/news/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  delete: (id: number) => api.delete(`/news/${id}`),
  publish: (id: number) => api.post(`/news/${id}/publish`),
  archive: (id: number) => api.post(`/news/${id}/archive`),
};

// Important Numbers API
export const importantNumbersApi = {
  getAll: (params?: any) => api.get("/important-numbers", { params }),
  getById: (id: number) => api.get(`/important-numbers/${id}`),
  create: (data: any) => api.post("/important-numbers", data),
  update: (id: number, data: any) => api.put(`/important-numbers/${id}`, data),
  delete: (id: number) => api.delete(`/important-numbers/${id}`),
};

// Tickets API
export const ticketsApi = {
  getAll: (params?: any) => api.get("/tickets", { params }),
  getByNumber: (ticketNumber: string) => api.get(`/tickets/${ticketNumber}`),
  create: (data: FormData) =>
    api.post("/tickets", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: number, data: any) => api.put(`/tickets/${id}`, data),
  delete: (id: number) => api.delete(`/tickets/${id}`),
  reply: (id: number, data: FormData) =>
    api.post(`/tickets/${id}/reply`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  assign: (id: number, data: { assigned_to: number }) =>
    api.post(`/tickets/${id}/assign`, data),
  resolve: (id: number, data: { resolution_notes: string }) =>
    api.post(`/tickets/${id}/resolve`, data),
  close: (id: number) => api.post(`/tickets/${id}/close`),
  getStatistics: () => api.get("/tickets/statistics"),
  getCategories: () => api.get("/tickets/categories"),
};

// Notifications API
export const notificationsApi = {
  getAll: (params?: any) => api.get("/notifications", { params }),
  getUnreadCount: () => api.get("/notifications/unread-count"),
  markAsRead: (id: number) => api.post(`/notifications/${id}/read`),
  markAllAsRead: () => api.post("/notifications/mark-all-read"),
  delete: (id: number) => api.delete(`/notifications/${id}`),
  deleteRead: () => api.delete("/notifications/read"),
};

// Settings API
export const settingsApi = {
  // General RT Settings
  get: () => api.get("/settings"),
  getRTSettings: () => api.get("/settings"),
  update: (data: FormData) =>
    api.put("/settings", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updateRTSettings: (data: FormData) =>
    api.put("/settings", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Administrator CRUD
  getAdministrators: () => api.get("/settings/administrators"),
  getAdministrator: (id: number) => api.get(`/settings/administrators/${id}`),
  addAdministrator: (data: any) => api.post("/settings/administrators", data),
  createAdministrator: (data: any) =>
    api.post("/settings/administrators", data),
  updateAdministrator: (id: number, data: any) =>
    api.put(`/settings/administrators/${id}`, data),
  deleteAdministrator: (id: number) =>
    api.delete(`/settings/administrators/${id}`),
  generateAdminQrCode: (id: number) =>
    api.post(`/settings/administrators/${id}/qr-code`),

  // Alamat Lengkap
  getAddress: () => api.get("/settings/address"),
  updateAddress: (data: any) => api.put("/settings/address", data),

  // Akun Bank CRUD
  getBankAccounts: () => api.get("/settings/bank-accounts"),
  getBankAccount: (id: number) => api.get(`/settings/bank-accounts/${id}`),
  createBankAccount: (data: any) => api.post("/settings/bank-accounts", data),
  updateBankAccount: (id: number, data: any) =>
    api.put(`/settings/bank-accounts/${id}`, data),
  deleteBankAccount: (id: number) =>
    api.delete(`/settings/bank-accounts/${id}`),

  // Notifikasi Settings
  getNotificationSettings: () => api.get("/settings/notifications"),
  updateNotificationSettings: (data: any) =>
    api.put("/settings/notifications", data),

  // Log Aktivitas
  getActivityLogs: (params?: any) =>
    api.get("/settings/activity-logs", { params }),
};
