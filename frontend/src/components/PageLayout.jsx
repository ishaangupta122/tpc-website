import HeroSection from "./HeroSection";

const PageLayout = ({
  title,
  crumb = title,
  path,
  heading,
  heroImage = "/campus-gate.webp",
  children,
}) => (
  <>
    <HeroSection
      imageUrl={heroImage}
      title={title}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: crumb, href: path },
      ]}
    />
    <div className="flex justify-center">
      <div className="site-container w-full py-20">
        <h1 className="page-title mb-6">
          {heading[0]} <span className="text-black">{heading[1]}</span>
        </h1>
        <div className="space-y-6">{children}</div>
      </div>
    </div>
  </>
);

export default PageLayout;
