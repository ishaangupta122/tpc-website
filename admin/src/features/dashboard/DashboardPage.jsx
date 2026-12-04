import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { dashboardApi, DOCUMENT_SECTIONS } from "../../lib/api";
import { NAV_ITEMS, PAGES } from "../../navigation";
import { DEPARTMENTS } from "../../lib/constants";
import { useAuth } from "../../context";
import { useLoad } from "../../hooks/useLoad";
import { PageContainer, PageHeader } from "../../components/ui";

const COUNT_KEY = { placements: "placementYears" };

const sectionLabel = (value) =>
  DOCUMENT_SECTIONS.find((section) => section.value === value)?.label || value;
const departmentName = (key) =>
  DEPARTMENTS.find((department) => department.key === key)?.name || key;
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

const describe = (item) => {
  switch (item.type) {
    case "no-recent-notice":
      return {
        text: `No notice has been added in the last ${item.days} days.`,
        to: "/notices",
        action: "Add notice",
      };
    case "old-highlights":
      return {
        text: `${plural(item.count, "notice")} still highlighted on the home page after ${item.days} days.`,
        to: "/notices",
        action: "Review",
      };
    default:
      return null;
  }
};

const timeAgo = (iso) => {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return plural(hours, "hour") + " ago";
  const days = Math.floor(hours / 24);
  if (days < 30) return plural(days, "day") + " ago";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const Card = ({ title, loading, isEmpty, emptyMessage, children }) => (
  <div className="rounded-lg border border-neutral-200/60 bg-white p-6">
    <h2 className="mb-4 text-lg font-semibold text-neutral-800">{title}</h2>
    {loading ? (
      <p className="text-neutral-500">Loading...</p>
    ) : isEmpty ? (
      <p className="py-6 text-center text-neutral-500">{emptyMessage}</p>
    ) : (
      children
    )}
  </div>
);

const Reminders = ({ items }) => {
  const rows = items.map(describe).filter(Boolean);
  if (rows.length === 0) return null;
  return (
    <Card title="Reminders">
      <ul className="divide-y divide-neutral-100">
        {rows.map((row) => (
          <li key={row.text} className="flex items-center gap-3 py-2.5">
            <AlertTriangle size={18} className="shrink-0 text-amber-500" />
            <span className="flex-1 text-neutral-700">{row.text}</span>
            <Link
              to={row.to}
              className="shrink-0 inline-flex items-center gap-1 text-sm font-medium text-green-700 hover:underline">
              {row.action} <ArrowRight size={14} />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
};

const Overview = ({ counts, loading }) => (
  <Card title="Overview" loading={loading}>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
      {NAV_ITEMS.map((section) => ({
        ...section,
        count: counts[COUNT_KEY[section.key] || section.key],
      }))
        .filter((section) => section.count !== undefined)
        .map((section) => (
          <Link
            key={section.to}
            to={section.to}
            className="flex items-center gap-3 p-3 border border-neutral-200 rounded-lg hover:shadow-md hover:border-neutral-300 transition">
            <span className={`p-2.5 rounded-lg ${section.color}`}>
              <section.icon size={20} />
            </span>
            <div>
              <p className="text-xl font-bold text-neutral-800">{section.count}</p>
              <p className="text-sm text-neutral-500">{section.name}</p>
            </div>
          </Link>
        ))}
    </div>
  </Card>
);

const RecentChanges = ({ items, loading }) => (
  <Card
    title="Recent changes"
    loading={loading}
    isEmpty={items.length === 0}
    emptyMessage="Nothing has been added yet.">
    <ul className="divide-y divide-neutral-100">
      {items.map((item) => {
        const section = PAGES[item.section];
        const where =
          item.section === "documents"
            ? `Documents · ${sectionLabel(item.detail)}`
            : item.section === "departments"
              ? "Departments"
              : section?.name;
        const title = item.section === "departments" ? departmentName(item.detail) : item.title;
        return (
          <li key={`${item.section}-${item.id}`}>
            <Link
              to={section?.to || "/"}
              className="flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-md hover:bg-neutral-50">
              {section && (
                <span className={`p-1.5 rounded-md ${section.color}`}>
                  <section.icon size={16} />
                </span>
              )}
              <span className="flex-1 min-w-0">
                <span className="block truncate text-neutral-800">{title}</span>
                <span className="block text-xs text-neutral-500">
                  {where} · {item.action === "created" ? "Added" : "Edited"}
                </span>
              </span>
              <span className="shrink-0 text-sm text-neutral-500">{timeAgo(item.updatedAt)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  </Card>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useLoad(
    dashboardApi.get,
    "Could not load the dashboard."
  );

  return (
    <PageContainer>
      <PageHeader
        title={`Welcome, ${user?.name || "Admin"}`}
        subtitle="Here is what's new on the college website"
        error={error}
        onRetry={refresh}
      />

      {!error && (
        <>
          <Reminders items={data?.reminders || []} />
          <Overview counts={data?.counts || {}} loading={loading} />
          <RecentChanges items={data?.recent || []} loading={loading} />
        </>
      )}
    </PageContainer>
  );
};

export default DashboardPage;
