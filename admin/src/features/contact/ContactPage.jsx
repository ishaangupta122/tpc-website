import { contactApi } from "../../lib/api";
import { useDialogs } from "../../hooks/useListPage";
import { savedOrNull, useLoad } from "../../hooks/useLoad";
import { PageContainer, PageHeader, DetailsCard, DetailRow } from "../../components/ui";
import ContactFormModal from "./ContactFormModal";
import { SOCIAL_PLATFORMS } from "./socialPlatforms";

const ContactPage = () => {
  const dialogs = useDialogs();
  const { data, loading, error, refresh } = useLoad(
    contactApi.get,
    "Could not load the contact details."
  );
  const record = savedOrNull(data);

  return (
    <PageContainer>
      <PageHeader
        title="Contact"
        subtitle="Manage the college contact details"
        actionLabel={record ? "Edit Contact Details" : "Add Contact Details"}
        isEdit={Boolean(record)}
        onAction={() => (record ? dialogs.openEdit(record) : dialogs.openAdd())}
        error={error}
        onRetry={refresh}
      />

      <DetailsCard
        loading={loading}
        error={error}
        isEmpty={!record}
        emptyMessage="Nothing saved yet. The website hides the contact details until you add them.">
        {record && (
          <>
            <DetailRow label="College Name">{record.name}</DetailRow>
            <DetailRow label="Address">
              {(record.address || "").split("\n").map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </DetailRow>
            <DetailRow label="Phone Numbers">{(record.phones || []).join(", ")}</DetailRow>
            <DetailRow label="Email">{record.email}</DetailRow>
            <DetailRow label="Office Hours">{record.hours || "—"}</DetailRow>
            {SOCIAL_PLATFORMS.map(({ key, label }) => {
              const link = record.socials?.[key];
              return (
                <DetailRow key={key} label={label}>
                  {link ? (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-700 hover:underline break-all">
                      {link}
                    </a>
                  ) : (
                    "Hidden on the website"
                  )}
                </DetailRow>
              );
            })}
          </>
        )}
      </DetailsCard>

      <ContactFormModal
        isOpen={dialogs.formOpen}
        onClose={dialogs.close}
        contact={dialogs.formItem}
        onSaved={refresh}
      />
    </PageContainer>
  );
};

export default ContactPage;
