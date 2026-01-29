import api from '../api/axios';

export const createLeave = async (leaveData) => {
  return api.post('/leaves', leaveData);
};

export const getMyLeaves = async () => {
  return api.get('/leaves');
};

export const getAllLeaves = async () => {
  return api.get('/leaves/all');
};

export const updateLeave = async (id, updateData) => {
  return api.put(`/leaves/${id}`, updateData);
};

export const deleteLeave = async (id) => {
  return api.delete(`/leaves/${id}`);
};
