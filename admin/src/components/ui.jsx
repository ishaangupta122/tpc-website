import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { GripVertical, Search, PenBoxIcon, Plus, Eye, Trash2 } from "lucide-react";
import { Button } from "primereact/button";

export const ErrorBanner = ({ message, onRetry }) => (
  <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
    <span>{message}</span>
    {onRetry && (
      <button type="button" onClick={onRetry} className="cursor-pointer font-semibold underline">
        Retry
      </button>
    )}
  </div>
);

export const DataCard = ({ value, loading, emptyMessage, onReorder, children }) => (
  <div className="space-y-3">
    <div className="bg-white border border-neutral-200/30 rounded-md overflow-hidden">
      <DataTable
        value={value}
        paginator={!onReorder}
        rows={10}
        reorderableRows={Boolean(onReorder)}
        onRowReorder={(e) => onReorder?.(e.value)}
        loading={loading}
        emptyMessage={emptyMessage}
        scrollable
        tableStyle={{ minWidth: "50rem" }}
        tableClassName="whitespace-nowrap">
        {onReorder && (
          <Column
            rowReorder
            rowReorderIcon={
              <GripVertical size={18} className="p-datatable-reorderablerow-handle text-gray-500" />
            }
            header=""
            style={{ width: "3rem" }}
          />
        )}
        <Column
          header="S.NO"
          body={(rowData, { rowIndex }) => rowIndex + 1}
          style={{ textAlign: "center" }}
        />
        {children}
      </DataTable>
    </div>
  </div>
);

export const DetailRow = ({ label, children }) => (
  <div className="grid gap-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
    <dt className="text-sm font-medium text-gray-500">{label}</dt>
    <dd className="min-w-0 break-words text-gray-900">{children}</dd>
  </div>
);

export const DetailsCard = ({ loading, error, isEmpty, emptyMessage, children }) =>
  error ? null : (
    <div className="rounded-lg border border-neutral-200/60 bg-white p-6">
      {loading ? (
        <p className="text-neutral-500">Loading...</p>
      ) : isEmpty ? (
        <p className="py-6 text-center text-neutral-500">{emptyMessage}</p>
      ) : (
        <dl className="divide-y divide-gray-200">{children}</dl>
      )}
    </div>
  );

export const FilterBar = ({ search, onSearchChange, placeholder = "Search...", filter }) => (
  <div className="flex flex-col sm:flex-row justify-between gap-4 bg-white p-4 rounded-lg border border-neutral-200/60">
    <div className="relative flex-grow">
      <input
        type="search"
        placeholder={placeholder}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:border-green-500"
      />
      <Search className="w-5 h-5 absolute left-3 top-2.5 text-neutral-400" />
    </div>
    {filter && (
      <select
        value={filter.value}
        onChange={(e) => filter.onChange(e.target.value)}
        className="px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:border-green-500">
        <option value="">{filter.allLabel}</option>
        {filter.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    )}
  </div>
);

export const PageContainer = ({ children, ...props }) => (
  <section className="p-6 space-y-6 max-w-7xl mx-auto" {...props}>
    {children}
  </section>
);

export const PageHeader = ({
  title,
  subtitle,
  actionLabel,
  onAction,
  isEdit = false,
  children,
  error,
  onRetry,
}) => (
  <>
    <div className="flex justify-between items-center bg-white p-4 rounded-lg border border-neutral-200/60">
      <div>
        <h1 className="text-2xl font-bold text-neutral-800">{title}</h1>
        {subtitle && <div className="text-neutral-500">{subtitle}</div>}
      </div>
      {children}
      {!children && actionLabel && (
        <Button
          icon={isEdit ? <PenBoxIcon /> : <Plus />}
          label={actionLabel}
          className={`${isEdit ? "p-button-warning" : "p-button-success"} space-x-2`}
          onClick={onAction}
        />
      )}
    </div>
    {error && <ErrorBanner message={error} onRetry={onRetry} />}
  </>
);

export const RowActions = ({ onView, onEdit, onDelete }) => (
  <div className="flex gap-1">
    {onView && (
      <Button
        icon={<Eye />}
        className="p-button-text p-button-info"
        onClick={onView}
        tooltip="View"
      />
    )}
    {onEdit && (
      <Button
        icon={<PenBoxIcon />}
        className="p-button-text p-button-warning"
        onClick={onEdit}
        tooltip="Edit"
      />
    )}
    {onDelete && (
      <Button
        icon={<Trash2 />}
        className="p-button-text p-button-danger"
        onClick={onDelete}
        tooltip="Delete"
      />
    )}
  </div>
);

export const TruncateText = ({ text = "", maxLength = 100 }) => (
  <p>{text.length > maxLength ? `${text.slice(0, maxLength)}...` : text}</p>
);
