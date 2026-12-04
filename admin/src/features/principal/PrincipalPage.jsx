import { principalApi } from "../../lib/api";
import { useDialogs } from "../../hooks/useListPage";
import { savedOrNull, useLoad } from "../../hooks/useLoad";
import { PageContainer, PageHeader, DetailsCard, DetailRow } from "../../components/ui";
import PrincipalFormModal from "./PrincipalFormModal";

const PrincipalPage = () => {
  const dialogs = useDialogs();
  const { data, loading, error, refresh } = useLoad(
    principalApi.get,
    "Could not load the Principal page."
  );
  const record = savedOrNull(data);

  return (
    <PageContainer>
      <PageHeader
        title="Principal"
        subtitle="Manage the principal's name, photo and message"
        actionLabel={record ? "Edit Principal Page" : "Add Principal Page"}
        isEdit={Boolean(record)}
        onAction={() => (record ? dialogs.openEdit(record) : dialogs.openAdd())}
        error={error}
        onRetry={refresh}
      />

      <DetailsCard
        loading={loading}
        error={error}
        isEmpty={!record}
        emptyMessage="Nothing saved yet. The website hides the principal's message until you add it.">
        {record && (
          <>
            <DetailRow label="Principal Name">{record.name || "—"}</DetailRow>
            <DetailRow label="Photo">
              {record.image ? (
                <img
                  src={record.image}
                  alt={record.name}
                  className="h-32 w-32 rounded-md border border-neutral-300 object-cover object-top"
                />
              ) : (
                "—"
              )}
            </DetailRow>
            <DetailRow label="Message">
              {record.message ? (
                <div className="space-y-3">
                  {record.message
                    .split(/\n\s*\n/)
                    .filter((paragraph) => paragraph.trim())
                    .map((paragraph, i) => (
                      <p key={i} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}
                </div>
              ) : (
                "—"
              )}
            </DetailRow>
          </>
        )}
      </DetailsCard>

      <PrincipalFormModal
        isOpen={dialogs.formOpen}
        onClose={dialogs.close}
        principal={dialogs.formItem}
        onSaved={refresh}
      />
    </PageContainer>
  );
};

export default PrincipalPage;
