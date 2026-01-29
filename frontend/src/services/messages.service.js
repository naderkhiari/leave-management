import api from "../api/axios";


export const getMessages = (data) => {
  return api.get("/messages/notifications", { params: data });
};
export const sendMessage = (data) => {
  return api.post("/messages/send", data);
}
export const markAsRead = (id) => {
  return api.put(`/messages/notifications/${id}/mark-read`);
}