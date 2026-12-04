import { ExternalLink } from "lucide-react";
import { useDocuments } from "../hooks/useResources";
import Loading from "./Loading";
import NoDataFound from "./NoDataFound";
import Error from "./Error";

const DocumentList = ({ section, title }) => {
  const { data: documents, loading, error, refresh } = useDocuments(section);

  if (error) return <Error error={error} onRetry={refresh} />;
  if (loading) return <Loading title={title} />;
  if (documents.length === 0) return <NoDataFound title={title} />;

  return (
    <ul className="list-disc list-inside space-y-2">
      {documents.map((doc) => (
        <li key={doc._id} className="text-emerald-800">
          <a
            href={doc.fileUrl || undefined}
            className="inline-flex items-center flex-wrap hover:text-blue-600 hover:underline">
            {doc.title}
            <ExternalLink className="w-4 h-4 ml-1 inline-block" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
};

export default DocumentList;
