export const DEPARTMENTS = [
  { key: "cse", name: "Computer Science & Engineering", facultyDepartment: "CSE" },
  { key: "mechanical", name: "Mechanical Engineering", facultyDepartment: "Mechanical" },
  { key: "civil", name: "Civil Engineering", facultyDepartment: "Civil" },
  { key: "electrical", name: "Electrical Engineering", facultyDepartment: "Electrical" },
  { key: "architectural", name: "Architectural Assistantship", facultyDepartment: "Architectural" },
  { key: "appliedScience", name: "Applied Science", facultyDepartment: "Applied Science" },
];

export const RESOURCE_TYPES = [
  { label: "HTML Page", value: "page" },
  { label: "PDF Document", value: "pdf" },
  { label: "External Link", value: "link" },
];

export const findHod = (faculty, department) =>
  faculty.find(
    (member) =>
      member.department === department.facultyDepartment &&
      /head of department|\bhod\b|incharge/i.test(member.designation || "")
  );

export const FACULTY_DEPARTMENT_OPTIONS = [
  { label: "Admin Staff", value: "Admin Staff" },
  { label: "Applied Science", value: "Applied Science" },
  { label: "Architectural Assistantship", value: "Architectural" },
  { label: "Civil Engineering", value: "Civil" },
  { label: "Computer Science Engineering", value: "CSE" },
  { label: "Mechanical Engineering", value: "Mechanical" },
  { label: "Electrical Engineering", value: "Electrical" },
];

export const TEACHING_DEPARTMENT_OPTIONS = FACULTY_DEPARTMENT_OPTIONS.filter(
  (option) => option.value !== "Admin Staff"
);

export const DESIGNATION_OPTIONS = [
  { label: "Chairman", value: "Chairman" },
  { label: "Vice Chairman", value: "Vice Chairman" },
  { label: "Secretary", value: "Secretary" },
  { label: "Member", value: "Member" },
];

export const EVENT_CATEGORY_OPTIONS = [
  { label: "College", value: "College" },
  ...TEACHING_DEPARTMENT_OPTIONS,
];

const ADMIN_STAFF_DESIGNATIONS = [
  "Superintendent",
  "PA to Principal",
  "Assistant",
  "Clerk",
  "Assistant Librarian",
];

const TEACHING_DESIGNATIONS = ["Head of Department", "Lecturer", "Guest Faculty", "Lab Assistant"];

export const designationsFor = (department) =>
  department === "Admin Staff" ? ADMIN_STAFF_DESIGNATIONS : TEACHING_DESIGNATIONS;

export const MAX_IMAGE_MB = 5;
export const MAX_PDF_MB = 20;
export const IMAGE_ACCEPT = "image/png,image/jpeg";

const tooBig = (file, megabytes) => file.size > megabytes * 1024 * 1024;
const sizeText = (file) => `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

export const checkImage = (file) => {
  if (!["image/jpeg", "image/png"].includes(file.type)) return "Choose a JPG or PNG image.";
  if (tooBig(file, MAX_IMAGE_MB))
    return `This image is too large (${sizeText(file)}). The limit is ${MAX_IMAGE_MB} MB.`;
  return "";
};

export const checkPdf = (file) => {
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) return "Choose a PDF file.";
  if (tooBig(file, MAX_PDF_MB))
    return `This file is too large (${sizeText(file)}). The limit is ${MAX_PDF_MB} MB.`;
  return "";
};
