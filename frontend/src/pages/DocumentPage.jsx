import PageLayout from "../components/PageLayout";
import DocumentList from "../components/DocumentList";

const DocumentPage = ({ path, section, title, crumb, heading, listTitle }) => (
  <PageLayout title={title} crumb={crumb} path={path} heading={heading}>
    <DocumentList section={section} title={listTitle} />
  </PageLayout>
);

export default DocumentPage;
