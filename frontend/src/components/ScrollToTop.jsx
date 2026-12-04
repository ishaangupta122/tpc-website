import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1));
      let frame;
      let tries = 0;
      const scrollToSection = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (tries++ < 30) {
          frame = requestAnimationFrame(scrollToSection);
        }
      };
      scrollToSection();
      return () => cancelAnimationFrame(frame);
    }

    if (window.history.state && window.history.state.scrollY) {
      window.scrollTo(0, window.history.state.scrollY);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    let timeout;
    const saveScrollPosition = () => {
      if (timeout) return;
      timeout = setTimeout(() => {
        const state = window.history.state || {};
        window.history.replaceState({ ...state, scrollY: window.scrollY }, "");
        timeout = null;
      }, 100);
    };

    window.addEventListener("scroll", saveScrollPosition);
    return () => {
      window.removeEventListener("scroll", saveScrollPosition);
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  return null;
};

export default ScrollToTop;
