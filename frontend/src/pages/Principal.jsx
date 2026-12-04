import { usePrincipal } from "../hooks/useResources";
import Loading from "../components/Loading";
import { usePageTitle } from "../hooks/usePageTitle";

const PrincipalProfile = () => {
  usePageTitle("Principal's Message");
  const { data: principal, loading } = usePrincipal();
  const paragraphs = principal.message.split(/\n\s*\n/).filter((paragraph) => paragraph.trim());

  if (loading) return <Loading title="Principal Message" />;

  return (
    <div className="bg-white">
      <div className="site-container py-10 md:py-14">
        <section>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-stretch">
            {principal.image && (
              <figure className="lg:col-span-5 relative rounded-lg overflow-hidden min-h-[360px] h-[60vh] lg:h-auto">
                <img
                  src={principal.image}
                  alt="Principal, Thapar Polytechnic College"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </figure>
            )}

            <div className={principal.image ? "lg:col-span-7" : "lg:col-span-12"}>
              <h1 className="page-title mb-3">
                Message from the <span className="text-black">Principal</span>
              </h1>
              {principal.name && (
                <p className="text-lg italic text-gray-900 mb-6">- {principal.name}</p>
              )}
              {!principal.saved && (
                <p className="text-gray-600">
                  The principal&apos;s message will be published soon.
                </p>
              )}
              <div className="text-gray-700 leading-7 space-y-4">
                {paragraphs.map((paragraph, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="pb-14 md:pb-20">
        <div className="site-container">
          <h2 className="section-title text-center mb-10">
            Key <span className="text-black">Highlights</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {principal.highlights.map((highlight, index) => (
              <div key={index} className="rounded-xl bg-gray-50 p-6 sm:p-8">
                <h3 className="card-title mb-4">{highlight.title}</h3>
                <ul className="list-disc space-y-2 pl-5 text-gray-700 marker:text-emerald-800">
                  {(highlight.points || []).map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default PrincipalProfile;
