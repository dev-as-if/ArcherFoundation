import { create } from "zustand";

const decodeJwtPayload = (token) => {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
};

const existingToken = localStorage.getItem("token") || "";
const existingPayload = existingToken ? decodeJwtPayload(existingToken) : null;

export const authStore = create((set) => ({
  user: existingPayload
    ? {
        _id: existingPayload.id,
        email: existingPayload.email,
        role: existingPayload.role
      }
    : null,
  token: existingToken,
  setAuth: (payload) => {
    localStorage.setItem("token", payload.token);
    set(payload);
  },
  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: "" });
  }
}));
