const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

export const taskApi = {
  getAll: (status = "all") => request(`/tasks?status=${status}`),
  create: (task) =>
    request("/tasks", {
      method: "POST",
      body: JSON.stringify(task),
    }),
  complete: (taskId, payload = {}) =>
    request(`/tasks/${taskId}/complete`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  remove: (taskId) =>
    request(`/tasks/${taskId}`, {
      method: "DELETE",
    }),
};

export const recommendationApi = {
  getNextMission: (context) =>
    request("/recommendations/next", {
      method: "POST",
      body: JSON.stringify(context),
    }),
};

export const gamificationApi = {
  getStats: () => request("/gamification/stats"),
  getHistory: (limit = 10) => request(`/gamification/history?limit=${limit}`),
};
