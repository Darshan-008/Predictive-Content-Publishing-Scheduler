const API_BASE = (import.meta.env.VITE_API_URL as string) || "http://localhost:4000/api";

function getAuthHeader() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path: string, options: RequestInit = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...getAuthHeader(),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || err.message || "Request failed");
  }
  return res.json().catch(() => null);
}

// Auth functions
export async function register(email: string, password: string, name?: string) {
  const res = await request(`/auth/register`, {
    method: "POST",
    body: JSON.stringify({ email, password, name }),
  });
  if (res?.token) {
    localStorage.setItem("token", res.token);
    localStorage.setItem("user", JSON.stringify(res.user));
  }
  return res;
}

export async function login(email: string, password: string) {
  const res = await request(`/auth/login`, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (res?.token) {
    localStorage.setItem("token", res.token);
    localStorage.setItem("user", JSON.stringify(res.user));
  }
  return res;
}

export async function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getCurrentUser() {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
}

// Posts functions
export async function getPosts() {
  return request(`/posts`, { method: "GET" });
}

export async function createPost(payload: any) {
  return request(`/posts`, { method: "POST", body: JSON.stringify(payload) });
}

export async function updatePost(id: string, payload: any) {
  return request(`/posts/${id}`, { method: "PUT", body: JSON.stringify(payload) });
}

export async function deletePost(id: string) {
  return request(`/posts/${id}`, { method: "DELETE" });
}

// Scheduled Posts functions
export async function getScheduledPosts() {
  return request(`/scheduled-posts`, { method: "GET" });
}

export async function createScheduledPost(payload: any) {
  return request(`/scheduled-posts`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateScheduledPost(id: string, payload: any) {
  return request(`/scheduled-posts/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteScheduledPost(id: string) {
  return request(`/scheduled-posts/${id}`, { method: "DELETE" });
}

// Analytics function
export async function getAnalytics() {
  return request(`/analytics`, { method: "GET" });
}

// AI Recommendations functions
export async function generateHeadline(content: string, platform: string) {
  const res = await request(`/recommendations/headline`, {
    method: "POST",
    body: JSON.stringify({ content, platform }),
  });
  return res.headline;
}

export async function generateRecommendation(context: {
  content: string;
  platform: string;
  analytics: any;
}) {
  return request(`/recommendations/idea`, {
    method: "POST",
    body: JSON.stringify(context),
  });
}

export async function generateHashtags(data: {
  content: string;
  platform: string;
  title?: string;
}) {
  return request(`/recommendations/hashtags`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Social Media Integration functions
export async function getSocialAccounts() {
  return request(`/social/accounts`, { method: "GET" });
}

export async function disconnectSocialAccount(accountId: string) {
  return request(`/social/accounts/${accountId}`, { method: "DELETE" });
}

export async function connectLinkedIn(accountData: {
  accessToken: string;
  accountId: string;
  accountName?: string;
  accountUsername?: string;
}) {
  return request(`/social/linkedin/callback`, {
    method: "POST",
    body: JSON.stringify(accountData),
  });
}

export async function connectTwitter(accountData: {
  accessToken: string;
  accountId: string;
  accountName?: string;
  accountUsername?: string;
}) {
  return request(`/social/twitter/callback`, {
    method: "POST",
    body: JSON.stringify(accountData),
  });
}

export async function connectInstagram(accountData: {
  accessToken: string;
  accountId: string;
  accountName?: string;
  accountUsername?: string;
}) {
  return request(`/social/instagram/callback`, {
    method: "POST",
    body: JSON.stringify(accountData),
  });
}

export async function publishToSocialMedia(data: {
  platform: string;
  content: string;
  title?: string;
  accountId?: string;
}) {
  return request(`/social/publish`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getAccountStatistics(accountId: string) {
  return request(`/social/accounts/${accountId}/statistics`, { method: "GET" });
}

export async function getBestTimeToPost(accountId: string) {
  return request(`/social/accounts/${accountId}/best-time`, { method: "GET" });
}

// Settings functions
export async function updateEmail(email: string) {
  return request(`/settings/email`, {
    method: "PUT",
    body: JSON.stringify({ email }),
  });
}

export async function updatePassword(currentPassword: string, newPassword: string) {
  return request(`/settings/password`, {
    method: "PUT",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function deleteAccount() {
  return request(`/settings/account`, {
    method: "DELETE",
  });
}

// Export functions
export async function exportScheduledPostsCSV() {
  const res = await fetch(`${API_BASE}/export/scheduled-posts/csv`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  
  if (!res.ok) {
    throw new Error("Failed to export CSV");
  }
  
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `scheduled-posts-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export async function exportPostsCSV() {
  const res = await fetch(`${API_BASE}/export/posts/csv`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  
  if (!res.ok) {
    throw new Error("Failed to export CSV");
  }
  
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `posts-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

// Publish functions
export async function publishScheduledPost(postId: string) {
  return request(`/publish/scheduled/${postId}`, { method: "POST" });
}

export async function publishBatchScheduledPosts(postIds: string[]) {
  return request(`/publish/batch`, {
    method: "POST",
    body: JSON.stringify({ postIds }),
  });
}

export async function getPublishStatus(postId: string) {
  return request(`/publish/status/${postId}`, { method: "GET" });
}

export default {
  register,
  login,
  logout,
  getCurrentUser,
  getPosts,
  createPost,
  updatePost,
  deletePost,
  getScheduledPosts,
  createScheduledPost,
  updateScheduledPost,
  deleteScheduledPost,
  getAnalytics,
  generateHeadline,
  generateRecommendation,
};
