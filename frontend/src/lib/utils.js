import { departments } from "../data/departments";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const formatDate = (value) => {
  const text = String(value ?? "").trim();
  if (/^\d{1,2} [A-Za-z]{3} \d{4}$/.test(text)) return text;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (iso && Number(iso[2]) >= 1 && Number(iso[2]) <= 12)
    return `${Number(iso[3])} ${MONTHS[Number(iso[2]) - 1]} ${iso[1]}`;
  return value;
};

export const formatExperience = (years, { lower = false } = {}) => {
  if (years === null || years === undefined || years === "") return "N/A";
  const n = Number(years);
  if (Number.isNaN(n)) return "N/A";
  const unit = lower ? "year" : "Year";
  if (n < 1) return `Less than 1 ${unit} at TPC`;
  return `${n} ${n === 1 ? unit : `${unit}s`} at TPC`;
};

export const optionsFrom = (records, pick, labelOf = (value) => value) => {
  const values = [
    ...new Set(
      records
        .map(pick)
        .map((v) => (v || "").trim())
        .filter(Boolean)
    ),
  ];
  return values
    .map((value) => ({ value, label: labelOf(value) }))
    .sort((a, b) => a.label.localeCompare(b.label));
};

export const validOption = (value, options) =>
  options.some((option) => option.value === value) ? value : "";

export const departmentLabel = (value) =>
  Object.values(departments).find((dept) => dept.category === value)?.name || value;
