import api from "../api/axios";

export const createEmployee = (data) => {
  return api.post("/employees", data);
};

export const getAllEmployees = () => {
  return api.get("/employees");
};

export const updateEmployee = (id,updateData) => {
  return api.put(`/employees/${id}`, updateData);
}