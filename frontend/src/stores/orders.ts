import { defineStore } from "pinia";

export interface ProductionOrder {
  id: number;
  productName: string;
  quantity: number;
  status: "Pending" | "In Progress" | "Completed";
  dueDate: string;
  priorityScore: number;
}

interface ApiErrorPayload {
  message?: string;
  errors?: string[];
}

class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(url, options);
  const payload = (await response.json().catch(() => ({}))) as T &
    ApiErrorPayload;
  if (!response.ok) {
    throw new ApiError(
      payload.errors?.join(", ") || payload.message || "Request failed",
      response.status,
    );
  }
  return payload;
}

export const useOrdersStore = defineStore("orders", {
  state: () => ({
    orders: [] as ProductionOrder[],
    loading: false,
    error: "",
    token: localStorage.getItem("sudu_token") || "",
    user: localStorage.getItem("sudu_token")
      ? ({ username: "admin", role: "manager" } as {
          username: string;
          role: string;
        })
      : null,
  }),
  getters: {
    activeCount: (state) =>
      state.orders.filter((order) => order.status !== "Completed").length,
  },
  actions: {
    headers() {
      return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
      };
    },
    async login(username: string, password: string) {
      const payload = await apiRequest<{
        token: string;
        user: { username: string; role: string };
      }>("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      this.token = payload.token;
      this.user = payload.user;
      localStorage.setItem("sudu_token", payload.token);
      await this.fetchOrders();
    },
    logout() {
      this.token = "";
      this.user = null;
      this.orders = [];
      this.error = "";
      localStorage.removeItem("sudu_token");
    },
    async fetchOrders() {
      if (!this.token) return;
      this.loading = true;
      this.error = "";
      try {
        const payload = await apiRequest<{ data: ProductionOrder[] }>(
          "/api/orders",
          {
            headers: { Authorization: `Bearer ${this.token}` },
          },
        );
        this.orders = payload.data;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) this.logout();
        else
          this.error =
            error instanceof Error
              ? error.message
              : "Unable to load production orders";
      } finally {
        this.loading = false;
      }
    },
    async createOrder(order: {
      productName: string;
      quantity: number;
      dueDate: string;
    }) {
      const payload = await apiRequest<{ data: ProductionOrder }>(
        "/api/orders",
        {
          method: "POST",
          headers: this.headers(),
          body: JSON.stringify(order),
        },
      );
      this.orders.push(payload.data);
      this.orders.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    },
    async updateStatus(id: number, status: ProductionOrder["status"]) {
      const payload = await apiRequest<{ data: ProductionOrder }>(
        `/api/orders/${id}`,
        {
          method: "PATCH",
          headers: this.headers(),
          body: JSON.stringify({ status }),
        },
      );
      const index = this.orders.findIndex((order) => order.id === id);
      if (index >= 0) this.orders[index] = payload.data;
    },
  },
});
