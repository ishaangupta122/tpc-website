import { useContact } from "../hooks/useResources";

const toEmbedUrl = (url) => {
  try {
    const { hostname, pathname } = new URL(url);
    if (!/(^|\.)instagram\.com$/i.test(hostname)) return null;
    const path = pathname.replace(/\/+$/, "");
    return path ? `https://www.instagram.com${path}/embed` : null;
  } catch {
    return null;
  }
};

const InstaEmbed = () => {
  const instagramUrl = useContact().data.socials.instagram;
  if (!instagramUrl) return null;
  const embedUrl = toEmbedUrl(instagramUrl);
  return (
    <div className="mx-auto w-full lg:w-[60%] lg:max-w-[410px]">
      <div className="rounded-lg shadow-lg bg-gradient-to-tl from-emerald-700 to-emerald-950 px-5 pt-4 pb-2 w-full lg:h-full">
        <div className="mb-5 flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-lg font-medium text-emerald-50 ">Instagram Updates</h3>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-50 rounded-2xl font-medium px-3 py-1 text-emerald-800 hover:bg-emerald-100 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white">
            Follow Us
          </a>
        </div>
        <div className="w-full flex justify-center items-center">
          <div className="w-full sm:max-w-[230px] md:max-w-full overflow-hidden rounded-md">
            {embedUrl && (
              <iframe
                src={embedUrl}
                title="Instagram updates"
                loading="lazy"
                className="block h-[480px] w-full border-0 bg-white"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstaEmbed;
