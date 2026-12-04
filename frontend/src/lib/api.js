import axios from "axios";

const DEFAULT_DEV_API = "http://localhost:3000";
const rawBaseUrl = import.meta.env.VITE_BASE_URL;

if (!rawBaseUrl && import.meta.env.PROD) {
  console.warn("VITE_BASE_URL is not set: API requests will target " + DEFAULT_DEV_API + ".");
}

export const API_BASE_URL = (rawBaseUrl || DEFAULT_DEV_API).replace(/\/+$/, "");
export const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY || "";

export const ENDPOINTS = {
  achievements: "/achievements",
  events: "/events",
  faculty: "/faculty",
  gallery: "/gallery",
  notices: "/notices",
  documents: "/documents",
  members: "/committee",
  placements: "/placements",
  successStories: "/success-stories",
  principal: "/principal",
  aicteCourses: "/aicte-courses",
  contact: "/contact",
  departments: "/departments",
};

const http = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

const ensureArray = (data, label) => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  throw new Error(`Unexpected response while loading ${label}. Is the backend running?`);
};

const toError = (error, label) => {
  const message =
    error?.response?.data?.message ||
    (error?.code === "ECONNABORTED" ? "The request timed out." : null) ||
    error?.message ||
    `Failed to load ${label}.`;
  return new Error(message);
};

export const getList = async (path, label) => {
  try {
    const { data } = await http.get(path);
    return ensureArray(data, label);
  } catch (error) {
    throw toError(error, label);
  }
};

export const getOne = async (path, label) => {
  try {
    const { data } = await http.get(path);
    return data;
  } catch (error) {
    throw toError(error, label);
  }
};

export const getAchievements = () => getList(ENDPOINTS.achievements, "achievements");
export const getAchievementById = (id) => getOne(`${ENDPOINTS.achievements}/${id}`, "achievement");

export const getEvents = () => getList(ENDPOINTS.events, "events");
export const getEventById = (id) => getOne(`${ENDPOINTS.events}/${id}`, "event");

export const getFaculty = () => getList(ENDPOINTS.faculty, "faculty list");
export const getFacultyById = (id) => getOne(`${ENDPOINTS.faculty}/${id}`, "faculty profile");

export const getGalleryImages = () => getList(ENDPOINTS.gallery, "images");

export const getMembers = () => getList(ENDPOINTS.members, "committee members");

export const getPlacements = () => getList(ENDPOINTS.placements, "placements");

export const getSuccessStories = () => getList(ENDPOINTS.successStories, "success stories");
export const getSuccessStoryById = (id) =>
  getOne(`${ENDPOINTS.successStories}/${id}`, "success story");

export const getNotices = () => getList(ENDPOINTS.notices, "notices");

export const getDocuments = (section) => getList(`${ENDPOINTS.documents}/${section}`, "documents");

export const getPrincipal = () => getOne(ENDPOINTS.principal, "principal page");

export const getAicteCourses = () => getList(ENDPOINTS.aicteCourses, "AICTE courses");

export const getDepartments = () => getList(ENDPOINTS.departments, "departments");

export const getContact = () => getOne(ENDPOINTS.contact, "contact details");
