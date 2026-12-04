import { useEffect } from "react";

const SITE_NAME = "Thapar Polytechnic College";
const HOME_TITLE = `${SITE_NAME}, Patiala`;

export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : HOME_TITLE;
  }, [title]);
};
