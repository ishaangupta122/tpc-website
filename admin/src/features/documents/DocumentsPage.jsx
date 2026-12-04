import { useEffect, useMemo, useState } from "react";
import { Column } from "primereact/column";
import { FileText } from "lucide-react";
import { DOCUMENT_SECTIONS, documentsApi } from "../../lib/api";
import { useDocuments } from "../../context";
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

const sectionLabel = (value) =>
  DOCUMENT_SECTIONS.find((section) => section.value === value)?.label || value;

const DocumentsPage = () => {
  const { items, loading, error, refresh, create, update, remove } = useDocuments();
  const dialogs = useDialogs();
  const confirmDelete = useConfirmDelete();
  const notify = useNotify();
  const [search, setSearch] = useState("");
  const [section, setSection] = useState("");

  const [rows, setRows] = useState(items);
  useEffect(() => setRows(items), [items]);

  const documents = useMemo(
    () =>
      rows.filter(
        (doc) =>
          matchesSearch(doc, ["title"], search) && (section === "" || doc.section === section)
      ),
    [rows, search, section]
  );

  const canReorder = section !== "" && search.trim() === "";

  const handleReorder = async (next) => {
    setRows((prev) => [...prev.filter((doc) => doc.section !== section), ...next]);
    try {
      await documentsApi.reorder(
        section,
        next.map((doc) => doc._id)
      );
      await refresh();
      notify.success(`${sectionLabel(section)} order saved.`);
    } catch (err) {
      setRows(items);
      notify.error(err.message, "Could not save the order");
    }
  };

  const handleSubmit = async (values, file) => {
    if (dialogs.formItem) await update(dialogs.formItem, values, file);
    else await create(values, file);
    notify.success(dialogs.formItem ? "Document updated." : "Document added.");
  };

  const handleDelete = (doc) =>
    confirmDelete({
      message: `Are you sure you want to delete "${doc.title}" ?`,
      onConfirm: () => remove(doc),
      successMessage: "Document deleted.",
    });

  return (
    <PageContainer>
      <PageHeader
        title="Documents"
        subtitle="PDFs for the top bar links. Choose a section, then drag the handle on a row to change its order"
        actionLabel="Add Document"
        onAction={dialogs.openAdd}
        error={error}
        onRetry={refresh}
      />
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search Documents..."
        filter={{
          value: section,
          onChange: setSection,
          allLabel: "All Sections",
          options: DOCUMENT_SECTIONS,
        }}
      />
      <DataCard
        value={documents}
        loading={loading}
        emptyMessage="No Documents Found."
        onReorder={canReorder ? handleReorder : undefined}>
        <Column
          field="section"
          header="SECTION"
          body={(row) => sectionLabel(row.section)}
          sortable
        />
        <Column
          field="title"
          header="TITLE"
          body={(row) => <TruncateText text={row.title} maxLength={60} />}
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
        entity="Document"
        sections={DOCUMENT_SECTIONS}
        onSubmit={handleSubmit}
      />
    </PageContainer>
  );
};

export default DocumentsPage;
