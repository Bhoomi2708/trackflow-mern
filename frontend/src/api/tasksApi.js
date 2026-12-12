const API_BASE = import.meta.env.VITE_API_URL || "/api";

/**
 * Custom error for failed API requests so UI components can display
 * both the main error message and detailed validation bullets.
 */
export class ApiClientError extends Error {
  constructor(message, details = [], status = 500) {
    super(message);
    this.name = "ApiClientError";
    this.details = details;
    this.status = status;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.message || `Request failed with status ${response.status}`;
    const details = Array.isArray(payload?.errors) ? payload.errors : [];
    throw new ApiClientError(message, details, response.status);
  }

  return payload;
}

export async function checkHealth() {
  return request("/health");
}

export async function fetchTasks(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  if (filters.priority && filters.priority !== "all") {
    params.set("priority", filters.priority);
  }
  if (filters.category && filters.category !== "all") {
    params.set("category", filters.category);
  }
  if (filters.search && filters.search.trim()) {
    params.set("search", filters.search.trim());
  }

  const queryString = params.toString();
  return request(`/tasks${queryString ? `?${queryString}` : ""}`);
}

export async function createTask(taskData) {
  return request("/tasks", {
    method: "POST",
    body: JSON.stringify(taskData),
  });
}

export async function updateTask(id, updates) {
  return request(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

export async function deleteTask(id) {
  return request(`/tasks/${id}`, {
    method: "DELETE",
  });
}
