import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { RESOURCE_KINDS, kindOf } from "../lib/departmentResources";

const ResourceCard = ({ resource, basePath }) => {
  const { Icon } = RESOURCE_KINDS[kindOf(resource)];
  const className =
    "group flex h-full items-center gap-4 rounded-xl bg-gray-50 p-4 transition-colors hover:bg-emerald-50";
  const body = (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-white">
        <Icon size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-gray-900 group-hover:text-emerald-900">
          {resource.title}
        </span>
      </span>
      <ArrowRight
        size={16}
        className="shrink-0 text-emerald-800 transition-transform group-hover:translate-x-1"
      />
    </>
  );

  if (resource.type === "pdf")
    return (
      <a href={resource.fileUrl} target="_blank" rel="noopener noreferrer" className={className}>
        {body}
      </a>
    );
  if (resource.type === "link")
    return (
      <a href={resource.url} target="_blank" rel="noopener noreferrer" className={className}>
        {body}
      </a>
    );
  return (
    <Link to={`${basePath}/pages/${resource.slug}`} className={className}>
      {body}
    </Link>
  );
};

export default ResourceCard;
