import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_BASE_URL
});

let accessToken = null;
let unauthorizedHandler = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && accessToken) {
      accessToken = null;
      unauthorizedHandler?.();
    }

    return Promise.reject(error);
  }
);

function toRoomFormData(data) {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (key === "image") {
      if (value?.[0]) {
        formData.append("image", value[0]);
      }
    } else if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  return formData;
}

export async function registerUser(data) {
  return await api.post("/auth/register", data);
}

export async function loginUser(data) {
  return await api.post("/auth/login", data);
}

export async function addRoom(data) {
  return await api.post("/rooms/add", toRoomFormData(data));
}

export async function getRooms() {
  return await api.get("/rooms");
}

export async function updateRoom(data) {
  return await api.post("/rooms/update", toRoomFormData(data));
}

export async function deleteRoom(data) {
  return await api.post("/rooms/delete", data);
}

export async function searchRooms(data) {
  return await api.post("/rooms/search", data);
}

export async function bookRoom(data) {
  return await api.post("/bookings/place", data);
}

export async function cancelBooking(data) {
  return await api.post("/bookings/cancel", data);
}

export async function updateProfile(data) {
  return await api.post("/profile/update", data);
}
