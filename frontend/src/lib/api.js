import { axiosInstance } from "./axios";

export const signup = async (signupData) => {
  const response = await axiosInstance.post("/auth/signup", signupData);
  return response.data;
};

export const login = async (loginData) => {
  const response = await axiosInstance.post("/auth/login", loginData);
  return response.data;
};
export const logout = async () => {
  const response = await axiosInstance.post("/auth/logout");
  return response.data;
};

export const getAuthUser = async () => {
  try {
    const res = await axiosInstance.get("/auth/me");
    return res.data;
  } catch (error) {
    console.log("Error in getAuthUser:", error);
    if (error.response?.status === 401) return null; // signed out
    throw error;
  }
};

export const completeOnboarding = async (userData) => {
  const response = await axiosInstance.post("/auth/onboarding", userData);
  return response.data;
};

export async function getUserFriends() {
  const response = await axiosInstance.get("/users/friends");
  return response.data;
}

export async function getOutgoingFriendReqs() {
  const response = await axiosInstance.get("/users/outgoing-friend-requests");
  return response.data;
}

export async function sendFriendRequest(userId) {
  const response = await axiosInstance.post(`/users/friend-request/${userId}`);
  return response.data;
}

export async function getFriendRequests() {
  const response = await axiosInstance.get("/users/friend-requests");
  return response.data;
}

export async function acceptFriendRequest(requestId) {
  const response = await axiosInstance.put(`/users/friend-request/${requestId}/accept`);
  return response.data;
}

export async function getStreamToken() {
  const response = await axiosInstance.get("/chat/token");
  return response.data;
}

export async function getPartners({ q, speaks, learning, match, page }) {
  const params = { q, speaks, learning, match, page };
  const response = await axiosInstance.get("/users/partners", { params });
  return response.data;
}

export async function deleteFriendRequest(requestId) {
  const response = await axiosInstance.delete(`/users/friend-request/${requestId}`);
  return response.data;
}

export async function updateMyProfile(profile) {
  const response = await axiosInstance.put("/users/me", profile);
  return response.data;
}

export async function uploadMyPhoto(image) {
  const response = await axiosInstance.put("/users/me/photo", { image });
  return response.data;
}

export async function removeMyPhoto() {
  const response = await axiosInstance.delete("/users/me/photo");
  return response.data;
}

export async function registerFriendInChat(friendId) {
  const response = await axiosInstance.post(`/chat/friends/${friendId}`);
  return response.data;
}

export async function getLanguageHelp(request) {
  const response = await axiosInstance.post("/ai/language", request);
  return response.data;
}

export async function declineCall(messageId) {
  const response = await axiosInstance.post(`/chat/calls/${messageId}/decline`);
  return response.data;
}
