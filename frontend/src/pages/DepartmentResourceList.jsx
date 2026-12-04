import { Link, useParams } from "react-router-dom";
import { MoveLeft } from "lucide-react";
import HeroSection from "../components/HeroSection";
import Loading from "../components/Loading";
import Error from "../components/Error";
import ResourceCard from "../components/ResourceCard";
import { RESOURCE_KINDS, groupResources } from "../lib/departmentResources";
import { departments } from "../data/departments";
import { useDepartments } from "../hooks/useResources";

const DepartmentResourceList = ({ deptKey }) => {
  const { type } = useParams();
  const department = departments[deptKey];
  const { data, loading, error, refresh } = useDepartments();
  const resources = data.find((item) => item.key === deptKey)?.pages || [];
  const groupName = RESOURCE_KINDS[type]?.group;
  const items = groupResources(resources).find((g) => g.type === type)?.items || [];

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: department.shortName || department.name, href: department.basePath },
    { label: groupName || "Resources", href: `${department.basePath}/resources/${type}` },
  ];

  return (
    <>
      <HeroSection
        imageUrl={department.heroImage}
        title={groupName ? `${groupName}: ${department.name}` : department.name}
        breadcrumbs={breadcrumbs}
      />

      {error ? (
        <Error error={error} onRetry={refresh} />
      ) : loading ? (
        <Loading title={groupName || "Resources"} />
      ) : (
        <div className="site-container py-12 md:py-16">
          <Link
            to={department.basePath}
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-emerald-800 hover:underline">
            <MoveLeft size={16} />
            Back to {department.name}
          </Link>

          {items.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((resource) => (
                <li key={resource.slug}>
                  <ResourceCard resource={resource} basePath={department.basePath} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-gray-600">Nothing to show here yet.</p>
          )}
        </div>
      )}
    </>
  );
};

export default DepartmentResourceList;
