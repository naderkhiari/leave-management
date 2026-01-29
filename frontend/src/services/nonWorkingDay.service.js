import api from "../api/axios";

export const getNonWorkingDays = () => {
    return api.get("/nonworkingdays");
};
export const createNonWorkingDay = (data) => {
    return api.post("/nonworkingdays", data);
};