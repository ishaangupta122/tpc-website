import { useMemo } from "react";
import { Column } from "primereact/column";
import { departmentsApi } from "../../lib/api";
import { useFaculty } from "../../context";
import { DEPARTMENTS, RESOURCE_TYPES, findHod } from "../../lib/constants";
import { useDialogs } from "../../hooks/useListPage";
import { useLoad } from "../../hooks/useLoad";
import { PageContainer, PageHeader, DataCard, RowActions } from "../../components/ui";
import { ViewDialog } from "../../components/Dialogs";
import { FormSection, GroupCard } from "../../components/FormFields";
import DepartmentFormModal from "./DepartmentFormModal";

const typeLabel = (value) => RESOURCE_TYPES.find((type) => type.value === value)?.label || value;

const DepartmentsPage = () => {
  const dialogs = useDialogs();
  const { items: faculty } = useFaculty();
  const { data, loading, error, refresh } = useLoad(
    departmentsApi.list,
    "Could not load the departments."
  );

  const rows = useMemo(
    () =>
      DEPARTMENTS.map((department) => ({
        ...department,
        hod: findHod(faculty, department)?.name || "",
        pages: (data || []).find((item) => item.key === department.key)?.pages || [],
      })),
    [data, faculty]
  );

  const viewItem = dialogs.viewItem;

  return (
    <PageContainer>
      <PageHeader
        title="Departments"
        subtitle="Manage the extra pages of each department. The head of department comes from Faculty"
        error={error}
        onRetry={refresh}
      />
      <DataCard value={rows} loading={loading} emptyMessage="No Departments Found.">
        <Column field="name" header="DEPARTMENT" />
        <Column
          header="HEAD OF DEPARTMENT"
          body={(row) => row.hod || <span className="text-gray-400">Not set in Faculty</span>}
        />
        <Column
          header="OTHER PAGES"
          body={(row) => `${row.pages.length} ${row.pages.length === 1 ? "item" : "items"}`}
        />
        <Column
          header="ACTIONS"
          frozen
          alignFrozen="right"
          body={(row) => (
            <RowActions onView={() => dialogs.openView(row)} onEdit={() => dialogs.openEdit(row)} />
          )}
        />
      </DataCard>

      <DepartmentFormModal
        isOpen={dialogs.formOpen}
        onClose={dialogs.close}
        department={dialogs.formItem}
        onSaved={refresh}
      />
      <ViewDialog
        header="View Department"
        visible={dialogs.viewOpen}
        onHide={dialogs.close}
        fields={[
          { label: "Department", value: viewItem?.name },
          { label: "Head of Department", value: viewItem?.hod || "Not set in Faculty" },
        ]}
        extra={
          <FormSection title="Other Pages">
            {(viewItem?.pages || []).length === 0 ? (
              <p className="text-sm text-gray-500">No items.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {viewItem.pages.map((page, i) => (
                  <GroupCard key={page.slug || i} title={`Item ${i + 1} · ${page.title}`}>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">{typeLabel(page.type)}</span>
                      {page.type === "link" && ` · ${page.url}`}
                      {page.type === "pdf" && page.fileUrl && (
                        <>
                          {" · "}
                          <a
                            href={page.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 underline">
                            Open PDF
                          </a>
                        </>
                      )}
                    </p>
                    {page.type === "page" && (
                      <pre
                        tabIndex={0}
                        className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded bg-gray-100 p-3 font-mono text-xs text-gray-700">
                        {page.html}
                      </pre>
                    )}
                  </GroupCard>
                ))}
              </div>
            )}
          </FormSection>
        }
      />
    </PageContainer>
  );
};

export default DepartmentsPage;
