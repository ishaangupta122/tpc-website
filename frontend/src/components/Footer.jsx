import { MapPin } from "lucide-react";
import {
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
  FaEnvelope,
  FaPhone,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import { useContact } from "../hooks/useResources";

const quickLinks = [
  { title: "Admission", link: "/admission" },
  { title: "About Us", link: "/about" },
  { title: "Gallery", link: "/gallery" },
  { title: "Contact Us", link: "/contact" },
];

const resourceLinks = [
  { title: "Mandatory Disclosure", link: "/mandatory-disclosure" },
  { title: "List of Mentors", link: "/mentors-list" },
  { title: "Forms Download", link: "/forms-download" },
  { title: "College Magazine", link: "/magazines" },
];

const FooterLink = ({ title, link, external }) =>
  external ? (
    <a href={link} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {title}
    </a>
  ) : (
    <Link to={link} className={linkClass}>
      {title}
    </Link>
  );

const SOCIAL_ICONS = [
  { key: "facebook", label: "Facebook", Icon: FaFacebook },
  { key: "instagram", label: "Instagram", Icon: FaInstagram },
  { key: "linkedin", label: "LinkedIn", Icon: FaLinkedin },
  { key: "twitter", label: "X (Twitter)", Icon: FaTwitter },
];

const linkClass = "text-gray-300 hover:text-white transition-colors duration-300";

const Footer = () => {
  const { data: collegeContact } = useContact();
  const { name, addressLines, phones, email, socials } = collegeContact;
  const socialLinks = SOCIAL_ICONS.filter(({ key }) => socials[key]);
  const hasContact = addressLines.length > 0 || phones.length > 0 || email;

  return (
    <footer className="bg-black text-white">
      <div className="site-container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="col-span-1 lg:col-span-1">
            <div className="flex items-center justify-start gap-2 flex-wrap ">
              <Link to="/">
                <img src="/logo.png" alt="College Logo" className="h-16" loading="lazy" />
              </Link>
              {name && <h1 className="text-sm font-bold">{name}</h1>}
            </div>
            <p className="mt-4 text-xs text-gray-300">
              Empowering minds, shaping futures, and fostering excellence in education since 1956.
            </p>
          </div>

          <nav aria-label="Quick links" className="text-left lg:text-center ">
            <h2 className="font-semibold mb-4">Quick Links</h2>
            <ul className="space-y-2 text-sm">
              {quickLinks.map((item) => (
                <li key={item.link}>
                  <FooterLink {...item} />
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Documents" className="text-left lg:text-center">
            <h2 className="font-semibold mb-4">Documents</h2>
            <ul className="space-y-2 text-sm">
              {resourceLinks.map((item) => (
                <li key={item.link}>
                  <FooterLink {...item} />
                </li>
              ))}
            </ul>
          </nav>

          {hasContact && (
            <div className="lg:flex flex-col items-center justify-start">
              <h2 className="font-semibold mb-4">Contact Us</h2>
              <address className="not-italic text-gray-300 space-y-2 text-sm">
                {addressLines.length > 0 && (
                  <div className="flex justify-start gap-2">
                    <MapPin className="mt-1 shrink-0" />
                    <div className="flex flex-col">
                      {name && <span>{name},</span>}
                      {addressLines.map((line) => (
                        <span key={line}>{line}</span>
                      ))}
                    </div>
                  </div>
                )}
                {phones.length > 0 && (
                  <div className="flex justify-start items-center gap-2 flex-wrap">
                    <FaPhone className="shrink-0" />
                    {phones.map(({ display, tel }, index) => (
                      <span key={tel}>
                        <a href={`tel:${tel}`}>
                          {index === 0 ? "+91 " : ""}
                          {display}
                        </a>
                        {index < phones.length - 1 && ","}
                      </span>
                    ))}
                  </div>
                )}
                {email && (
                  <a href={`mailto:${email}`} className="flex justify-start items-center gap-2">
                    <FaEnvelope className="shrink-0" /> {email}
                  </a>
                )}
              </address>
            </div>
          )}
        </div>

        <div className="mt-8 pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
            <div className="flex space-x-6">
              {socialLinks.map(({ key, label, Icon }) => (
                <a
                  key={key}
                  href={socials[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="text-gray-200 hover:text-white transition-colors duration-300">
                  <Icon className="w-6 h-6" />
                </a>
              ))}
            </div>
            <div className="text-gray-200 text-sm text-center">
              © {new Date().getFullYear()}
              {name ? ` ${name}` : ""}. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
