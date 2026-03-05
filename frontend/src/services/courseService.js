import axios from "axios";

const API_BASE = "http://localhost:8080/api";

export const getNotes = (courseId) =>
  axios.get(`${API_BASE}/courses/${courseId}/notes`);

export const uploadNote = (courseId, formData) =>
  axios.post(`${API_BASE}/courses/${courseId}/notes`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const getAssignments = (courseId) =>
  axios.get(`${API_BASE}/courses/${courseId}/submissions`);

export const uploadSubmission = (courseId, formData) =>
  axios.post(`${API_BASE}/courses/${courseId}/submissions/upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const downloadFile = (filename) =>
  `${API_BASE}/files/${filename}`;