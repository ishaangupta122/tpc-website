export const BLOCK_TYPES = {
  heading: { label: "Heading", hint: "Section title" },
  text: { label: "Text", hint: "Paragraphs" },
  imagetext: { label: "Image + text", hint: "Photo beside text" },
  gallery: { label: "Photos", hint: "One photo or a grid" },
  html: { label: "Custom HTML", hint: "Paste or load HTML" },
};

export const newKey = () => Math.random().toString(36).slice(2);

export const withKeys = (blocks = []) => blocks.map((block) => ({ ...block, _key: newKey() }));

export const serializeBlocks = (blocks) =>
  JSON.stringify(
    blocks.map((block) => {
      const rest = { ...block };
      delete rest._key;
      return rest;
    })
  );

export const validateBlocks = (blocks) => {
  const errors = {};
  const filled = (value) => (value || "").trim() !== "";
  blocks.forEach((block) => {
    let message = "";
    if (block.type === "heading" && !filled(block.text))
      message = "Enter the heading, or remove this block.";
    else if (block.type === "text" && !filled(block.text))
      message = "Enter the text, or remove this block.";
    else if (block.type === "imagetext" && !block.image) message = "Add a photo.";
    else if (block.type === "imagetext" && !filled(block.text)) message = "Enter the text.";
    else if (block.type === "gallery" && (block.images || []).length === 0)
      message = "Add at least one photo, or remove this block.";
    else if (block.type === "html" && !filled(block.html))
      message = "Enter the HTML, or remove this block.";
    if (message) errors[block._key] = message;
  });
  return errors;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const formatDisplayDate = (value) => {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!iso || Number(iso[2]) < 1 || Number(iso[2]) > 12) return value || "";
  return `${Number(iso[3])} ${MONTHS[Number(iso[2]) - 1]} ${iso[1]}`;
};

export const formatYears = (years, fallback = "N/A") => {
  if (years === null || years === undefined) return fallback;
  if (years < 1) return "Less than 1 year at TPC";
  return `${years} ${years === 1 ? "year" : "years"} at TPC`;
};

export const matchesSearch = (item, fields, query) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return fields.some((field) =>
    String(item[field] ?? "")
      .toLowerCase()
      .includes(needle)
  );
};
