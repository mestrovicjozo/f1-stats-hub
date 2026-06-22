import api from "../../api.js";

const register = async (data) => {
  const res = await api.post("/users", data);
  if (res.data) localStorage.setItem("user", JSON.stringify(res.data));
  return res.data;
};

const login = async (data) => {
  const res = await api.post("/users/login", data);
  if (res.data) localStorage.setItem("user", JSON.stringify(res.data));
  return res.data;
};

const logout = () => {
  localStorage.removeItem("user");
};

export default { register, login, logout };
