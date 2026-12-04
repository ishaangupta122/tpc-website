import { useResource } from "./useResource";
import * as api from "../lib/api";
import { principalKeyHighlights } from "../data/data";

const EMPTY = [];

const useList = (key, fetcher) => {
  const result = useResource(key, fetcher);
  return { ...result, data: result.data ?? EMPTY };
};

const useItem = (key, fetcher, id) => {
  const result = useResource(key, fetcher, Boolean(id));
  return { ...result, data: result.data ?? null };
};

export const useAchievements = () => useList("achievements", api.getAchievements);
export const useEvents = () => useList("events", api.getEvents);
export const useFaculty = () => useList("faculty", api.getFaculty);
export const useNotices = () => useList("notices", api.getNotices);
export const useDocuments = (section) =>
  useList(`documents:${section}`, () => api.getDocuments(section));
export const useMembers = () => useList("members", api.getMembers);
export const usePlacements = () => useList("placements", api.getPlacements);
export const useSuccessStories = () => useList("successStories", api.getSuccessStories);

export const useGalleryImages = () => {
  const result = useList("gallery", api.getGalleryImages);
  return { ...result, images: result.data };
};

export const useAchievement = (id) =>
  useItem(`achievements:${id}`, () => api.getAchievementById(id), id);
export const useEvent = (id) => useItem(`events:${id}`, () => api.getEventById(id), id);
export const useFacultyMember = (id) => useItem(`faculty:${id}`, () => api.getFacultyById(id), id);
export const useSuccessStory = (id) =>
  useItem(`successStories:${id}`, () => api.getSuccessStoryById(id), id);

export const usePrincipal = () => {
  const result = useResource("principal", api.getPrincipal);
  const saved = result.data || {};
  const data = {
    saved: Boolean(saved._id),
    name: saved.name || "",
    image: saved.image || "",
    message: saved.message || "",
    highlights: principalKeyHighlights,
  };
  return { ...result, data };
};

export const useAicteCourses = () => useList("aicteCourses", api.getAicteCourses);

const toTel = (phone) => {
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+")) return `+${digits}`;
  return digits.length === 10 ? `+91${digits}` : digits;
};

export const useContact = () => {
  const result = useResource("contact", api.getContact);
  const saved = result.data || {};
  const data = {
    saved: Boolean(saved._id),
    name: saved.name || "",
    addressLines: (saved.address || "").split("\n").filter(Boolean),
    phones: (saved.phones || [])
      .filter(Boolean)
      .map((display) => ({ display, tel: toTel(display) })),
    email: saved.email || "",
    hours: saved.hours || "",
    socials: saved.socials || {},
  };
  return { ...result, data };
};

export const useDepartments = () => useList("departments", api.getDepartments);
