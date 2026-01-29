import axios from "../api/axios";

export const register = (data) => {
  return axios.post("/users/register", data);
};

export const verifyEmail = (data) => {
  return axios.post("/users/verify-email", data);
};

export const Signin = (data) => {
  return axios.post("/users/login", data);
};

export const Logout = () => {
  return axios.post("/users/logout");
};

export const getMe = () => {
  return axios.get("/users/me");
};

