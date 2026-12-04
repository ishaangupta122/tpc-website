import { useEffect, useMemo, useState } from "react";
import { Column } from "primereact/column";
import { FileText } from "lucide-react";
import { useNotices } from "../../context";
import { noticesApi } from "../../lib/api";
import { useNotify } from "../../context/NotificationContext";
import { useDialogs, useConfirmDelete } from "../../hooks/useListPage";
import { matchesSearch } from "../../lib/utils";
import {
  PageContainer,
  PageHeader,
  FilterBar,
  DataCard,
  RowActions,
  TruncateText,
} from "../../components/ui";
import PdfFormModal from "../../components/PdfFormModal";

const NoticesPage = () => {
  const { items, loading, error, refresh, create, update, remove } = useNotices();
  const dialogs = useDialogs();
  const confirmDelete = useConfirmDelete();
  const notify = useNotify();
  const [search, setSearch] = useState("");

  const [rows, setRows] = useState(items);
  useEffect(() => setRows(items), [items]);

  const searching = search.trim() !== "";
  const notices = useMemo(
    () => (searching ? rows.filter((notice) => matchesSearch(notice, ["title"], search)) : rows),
    [rows, search, searching]
  );

  const handleReorder = async (next) => {
    setRows(next);
    try {
      await noticesApi.reorder(next.map((notice) => notice._id));
      await refresh();
      notify.success("Notice order saved.");
    } catch (err) {
      setRows(items);
      notify.error(err.message, "Could not save the order");
    }
  };

  const handleSubmit = async ({ title, highlight }, file) => {
    if (dialogs.formItem) await update(dialogs.formItem._id, { title, highlight }, file);
    else await create({ title, highlight }, file);
    notify.success(dialogs.formItem ? "Notice updated." : "Notice added.");
  };

  const handleDelete = (notice) =>
    confirmDelete({
      message: `Are you sure you want to delete "${notice.title}" ?`,
      onConfirm: () => remove(notice._id),
      successMessage: "Notice deleted.",
    });

  return (
    <PageContainer>
      <PageHeader
        title="Notices & Circulars"
        subtitle="Drag the handle on a row to change the order shown on the home page"
        actionLabel="Add Notice"
        onAction={dialogs.openAdd}
        error={error}
        onRetry={refresh}
      />
      <FilterBar search={search} onSearchChange={setSearch} placeholder="Search Notices..." />
      <DataCard
        value={notices}
        loading={loading}
        emptyMessage="No Notices Found."
        onReorder={searching ? undefined : handleReorder}>
        <Column
          field="title"
          header="TITLE"
          body={(row) => <TruncateText text={row.title} maxLength={50} />}
        />
        <Column
          header="HIGHLIGHT"
          field="highlight"
          body={(row) =>
            row.highlight ? (
              <span className="-mx-2 rounded bg-yellow-300 px-2 py-0.5">Yes</span>
            ) : (
              "No"
            )
          }
        />
        <Column
          header="PDF"
          body={(row) => (
            <a
              href={row.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-blue-600 hover:underline">
              <FileText size={16} /> Open
            </a>
          )}
        />
        <Column
          header="ACTIONS"
          frozen
          alignFrozen="right"
          body={(row) => (
            <RowActions onEdit={() => dialogs.openEdit(row)} onDelete={() => handleDelete(row)} />
          )}
        />
      </DataCard>

      <PdfFormModal
        isOpen={dialogs.formOpen}
        onClose={dialogs.close}
        item={dialogs.formItem}
        entity="Notice"
        highlightOption
        onSubmit={handleSubmit}
      />
    </PageContainer>
  );
};

export default NoticesPage;
