import { http } from "./http";

export const createCrudApi = (path, { multipart = true, fileField = "image" } = {}) => {
  const body = (data, file) => (multipart ? buildFormData(data, file, fileField) : data);

  return {
    list: async () => (await http.get(path)).data,
    get: async (id) => (await http.get(`${path}/${id}`)).data,
    create: async (data, file) => (await http.post(path, body(data, file))).data,
    update: async (id, data, file) => (await http.put(`${path}/${id}`, body(data, file))).data,
    remove: async (id) => (await http.delete(`${path}/${id}`)).data,
  };
};

export const buildFormData = (data = {}, file = null, fileField = "image") => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (key === fileField || value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((item) => formData.append(`${key}[]`, item));
    } else {
      formData.append(key, value);
    }
  });

  if (file) formData.append(fileField, file);
  return formData;
};

export const authApi = {
  login: async (email, password) => (await http.post("/auth/login", { email, password })).data,
  me: async () => (await http.get("/auth/me")).data,
};

export const dashboardApi = {
  get: async () => (await http.get("/dashboard")).data,
};

export const facultyApi = createCrudApi("/faculty");
export const eventsApi = createCrudApi("/events");
export const achievementsApi = createCrudApi("/achievements");

export const mediaApi = {
  uploadImage: async (file) => (await http.post("/media/image", buildFormData({}, file))).data.url,
  uploadPdf: async (file) => (await http.post("/media/pdf", buildFormData({}, file, "file"))).data,
};
export const principalApi = {
  get: async () => (await http.get("/principal")).data,
  save: async (data, file) =>
    (await http.put("/principal", buildFormData(data, file, "image"))).data,
};
export const contactApi = {
  get: async () => (await http.get("/contact")).data,
  save: async (data) => (await http.put("/contact", data)).data,
};
export const departmentsApi = {
  list: async () => (await http.get("/departments")).data,
  save: async (key, pages) => (await http.put(`/departments/${key}`, { pages })).data,
};
export const successStoriesApi = createCrudApi("/success-stories");
export const aicteCoursesApi = createCrudApi("/aicte-courses", { multipart: false });
export const galleryApi = createCrudApi("/gallery");
export const committeeApi = createCrudApi("/committee", { multipart: false });
export const noticesApi = {
  ...createCrudApi("/notices", { fileField: "file" }),
  reorder: async (ids) => (await http.put("/notices/reorder", { ids })).data,
};

export const placementsApi = {
  ...createCrudApi("/placements", { multipart: false }),
  addDepartment: async (year, department) =>
    (await http.post("/placements", { year, departments: [department] })).data,
  updateDepartment: async (id, departmentId, department) =>
    (await http.put(`/placements/${id}/departments/${departmentId}`, department)).data,
  removeDepartment: async (id, departmentId) =>
    (await http.delete(`/placements/${id}/departments/${departmentId}`)).data,
};

export const DOCUMENT_SECTIONS = [
  { label: "College Magazine", value: "magazines" },
  { label: "List of Mentors", value: "mentors-list" },
  { label: "Forms Download", value: "forms-download" },
  { label: "Mandatory Disclosure", value: "mandatory-disclosure" },
  { label: "TPC Newsletter", value: "tpc-newsletter" },
  { label: "Safe Working", value: "safe-working" },
  { label: "Extension of Approval (EOA)", value: "eoa" },
];

export const documentsApi = {
  list: async () => {
    const lists = await Promise.all(
      DOCUMENT_SECTIONS.map(async ({ value }) => (await http.get(`/documents/${value}`)).data)
    );
    return lists.flat();
  },
  reorder: async (section, ids) => (await http.put(`/documents/${section}/reorder`, { ids })).data,
  create: async (section, data, file) =>
    (await http.post(`/documents/${section}`, buildFormData({ title: data.title }, file, "file")))
      .data,
  update: async (section, id, data, file) =>
    (
      await http.put(
        `/documents/${section}/${id}`,
        buildFormData({ title: data.title }, file, "file")
      )
    ).data,
  remove: async (section, id) => (await http.delete(`/documents/${section}/${id}`)).data,
};
