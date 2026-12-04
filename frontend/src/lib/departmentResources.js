import { ExternalLink, FileDown, FileText } from "lucide-react";

// Each group shows this many items on the department page; more adds a "View all" link.
export const PREVIEW_LIMIT = 6;

export const RESOURCE_KINDS = {
  page: { Icon: FileText, group: "Pages" },
  pdf: { Icon: FileDown, group: "Documents" },
  link: { Icon: ExternalLink, group: "Links" },
};

export const kindOf = (resource) => (RESOURCE_KINDS[resource.type] ? resource.type : "page");

export const groupResources = (resources) =>
  Object.entries(RESOURCE_KINDS)
    .map(([type, { group }]) => ({
      type,
      group,
      items: resources.filter((resource) => kindOf(resource) === type),
    }))
    .filter(({ items }) => items.length > 0);
