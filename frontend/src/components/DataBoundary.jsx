import Loading from "./Loading";
import Error from "./Error";

const DataBoundary = ({ loading, error, onRetry, title, children }) => {
  if (error) return <Error error={error} onRetry={onRetry} />;
  if (loading) return <Loading title={title} />;
  return children;
};

export default DataBoundary;
