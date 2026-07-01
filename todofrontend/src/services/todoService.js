import axiosClient from "../api/axiosClient";

// Change "getTodos" to "getAllTodos"
export const getAllTodos = () => axiosClient.get("/todos");

export const getTodo = (id) => axiosClient.get(`/todos/${id}`);

export const createTodo = (data) =>
  axiosClient.post("/todos", data);

export const updateTodo = (id, data) =>
  axiosClient.put(`/todos/${id}`, data);

export const deleteTodo = (id) =>
  axiosClient.delete(`/todos/${id}`);