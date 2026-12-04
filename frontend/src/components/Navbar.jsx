import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import Topbar from "./Topbar";
import { MAIN_MENU, MOBILE_EXTRA_LINKS } from "../data/navigation";

const DESKTOP_LINK = "text-gray-700 hover:text-emerald-600 transition-colors";
const MOBILE_LINK = "block py-3 text-base font-medium hover:text-emerald-600 border-b";

const DesktopDropdown = ({ entry, open, onOpen, onClose, onNavigate }) => (
  <div className="relative group flex items-center" onMouseEnter={onOpen} onMouseLeave={onClose}>
    <button className={`${DESKTOP_LINK} flex items-center`}>
      {entry.label}
      <ChevronDown className="ml-1 w-4 h-4 group-hover:rotate-180 transition-transform duration-200" />
    </button>
    <div
      className={`absolute top-full mt-9 left-0 w-56 bg-gradient-to-b from-emerald-800 to-emerald-950 rounded-b-md shadow-lg transition-all duration-200 ${
        open ? "opacity-100 visible" : "opacity-0 invisible"
      }`}>
      <div className="py-2 text-white text-sm font-normal">
        {entry.items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className="block px-4 py-2 hover:bg-emerald-50 hover:text-emerald-600">
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  </div>
);

const MobileDropdown = ({ entry, open, onToggle, onNavigate }) => (
  <div className="border-b">
    <button
      onClick={onToggle}
      className="flex items-center justify-between w-full py-3 text-base font-medium text-gray-900 hover:text-emerald-600">
      <span>{entry.label}</span>
      <ChevronRight
        className={`w-5 h-5 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
      />
    </button>
    <div className={`overflow-hidden transition-all duration-200 ${open ? "max-h-96" : "max-h-0"}`}>
      <div className="pl-4 pb-3 space-y-2 font-medium">
        {entry.items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className="block py-2 text-gray-600 hover:text-emerald-600">
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  </div>
);

const Navbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [activeMobileDropdown, setActiveMobileDropdown] = useState(null);

  const toggleSidebar = () => setIsSidebarOpen((open) => !open);
  const closeAll = () => {
    setIsSidebarOpen(false);
    setActiveDropdown(null);
    setActiveMobileDropdown(null);
  };

  return (
    <div className="sticky top-0 z-50">
      <Topbar />

      <nav className="bg-white shadow-md">
        <div className="site-container">
          <div className="flex items-center justify-between h-24">
            <div className="flex items-center h-20 gap-4">
              <a href="/" className="flex items-center">
                <img src="/logo.png" alt="TPC-Logo" className="h-14 xl:h-20 w-auto" />
              </a>
              <div className="h-14 bg-green-800 w-[1px] rounded-lg"></div>
              <a
                href="https://ndl.iitkgp.ac.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center">
                <img src="/ndli-logo.png" alt="NDLI-Logo" className="h-9 xl:h-12 w-auto" />
              </a>
            </div>

            <button
              onClick={toggleSidebar}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500">
              <Menu className="w-6 h-6" />
            </button>

            <div className="hidden lg:flex items-center space-x-5 h-full font-medium mr-4">
              {MAIN_MENU.map((entry) =>
                entry.items ? (
                  <DesktopDropdown
                    key={entry.key}
                    entry={entry}
                    open={activeDropdown === entry.key}
                    onOpen={() => setActiveDropdown(entry.key)}
                    onClose={() => setActiveDropdown(null)}
                    onNavigate={closeAll}
                  />
                ) : (
                  <Link key={entry.to} to={entry.to} onClick={closeAll} className={DESKTOP_LINK}>
                    {entry.label}
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </nav>

      <div
        className={`fixed inset-y-0 left-0 w-full sm:w-80 bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}>
        <div className="flex items-center justify-between p-4 border-b">
          <Link to="/" onClick={closeAll} className="flex items-center">
            <img src="/logo.png" alt="Logo" className="h-12 w-auto" />
          </Link>
          <button
            onClick={toggleSidebar}
            aria-label="Close menu"
            className="p-2 rounded-md text-gray-600 hover:bg-gray-100">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto h-full pb-20">
          <div className="px-4 py-2">
            {MAIN_MENU.map((entry) =>
              entry.items ? (
                <MobileDropdown
                  key={entry.key}
                  entry={entry}
                  open={activeMobileDropdown === entry.key}
                  onToggle={() =>
                    setActiveMobileDropdown((current) => (current === entry.key ? null : entry.key))
                  }
                  onNavigate={closeAll}
                />
              ) : (
                <Link
                  key={entry.to}
                  to={entry.to}
                  onClick={closeAll}
                  className={`${MOBILE_LINK} text-gray-900`}>
                  {entry.label}
                </Link>
              )
            )}
            {MOBILE_EXTRA_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeAll}
                {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`${MOBILE_LINK} ${link.highlight ? "text-red-500 blink-animation" : "text-gray-900"}`}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={toggleSidebar} />
      )}
    </div>
  );
};

export default Navbar;
