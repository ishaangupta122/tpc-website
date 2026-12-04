import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import PageNotFound from "./pages/PageNotFound";
import Loading from "./components/Loading";

import { departments } from "./data/departments";
import { DOCUMENT_PAGES } from "./data/documentPages";

const ContactPage = lazy(() => import("./pages/Contact"));
const EventPage = lazy(() => import("./pages/EventPage"));
const AchievementPage = lazy(() => import("./pages/AchievementPage"));
const Faculty = lazy(() => import("./pages/Faculty"));
const ManagingCommittee = lazy(() => import("./pages/ManagingCommittee"));
const CollegePoliciesPage = lazy(() => import("./pages/Admission"));
const PrincipalProfile = lazy(() => import("./pages/Principal"));
const AdminStaff = lazy(() => import("./pages/AdminStaff"));
const HostelPage = lazy(() => import("./pages/Hostel"));
const LibraryPage = lazy(() => import("./pages/Library"));
const PlacementsTracker = lazy(() => import("./pages/Placements"));
const AicteCourses = lazy(() => import("./pages/AicteCourses"));
const GallerySection = lazy(() => import("./pages/Gallery"));
const DepartmentPage = lazy(() => import("./pages/DepartmentPage"));
const DocumentPage = lazy(() => import("./pages/DocumentPage"));
const HomePage = lazy(() => import("./pages/HomePage"));
const AboutPage = lazy(() => import("./pages/About"));
const DepartmentCustomPage = lazy(() => import("./pages/DepartmentCustomPage"));
const DepartmentResourceList = lazy(() => import("./pages/DepartmentResourceList"));
const SuccessStory = lazy(() => import("./pages/SuccessStory"));
const FacultyProfile = lazy(() => import("./pages/FacultyProfile"));

const departmentRoutes = Object.entries(departments).flatMap(([key, department]) => {
  const path = department.basePath;
  return [
    { path, element: <DepartmentPage {...department} deptKey={key} /> },
    { path: `${path}/pages/:slug`, element: <DepartmentCustomPage deptKey={key} /> },
    { path: `${path}/resources/:type`, element: <DepartmentResourceList deptKey={key} /> },
    { path: `${path}/achievements/:achievementId`, element: <AchievementPage /> },
    { path: `${path}/events/:eventId`, element: <EventPage /> },
  ];
});

const routes = [
  { path: "/", element: <HomePage /> },
  { path: "/about", element: <AboutPage /> },
  { path: "/contact", element: <ContactPage /> },
  { path: "/faculty", element: <Faculty /> },
  { path: "/faculty/:facultyId", element: <FacultyProfile /> },
  { path: "/managing-committee", element: <ManagingCommittee /> },
  { path: "/admission", element: <CollegePoliciesPage /> },
  { path: "/principal", element: <PrincipalProfile /> },
  { path: "/admin-staff", element: <AdminStaff /> },
  { path: "/hostel", element: <HostelPage /> },
  { path: "/library", element: <LibraryPage /> },
  { path: "/placements", element: <PlacementsTracker /> },
  { path: "/aicte-courses", element: <AicteCourses /> },
  { path: "/gallery", element: <GallerySection /> },
  { path: "/success-story/:storyId", element: <SuccessStory /> },
  { path: "/events/:eventId", element: <EventPage /> },
  { path: "/achievements/:achievementId", element: <AchievementPage /> },
  ...DOCUMENT_PAGES.map((page) => ({ path: page.path, element: <DocumentPage {...page} /> })),
  ...departmentRoutes,
];

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar />
      <Suspense fallback={<Loading title="page" fullPage />}>
        <Routes>
          {routes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Suspense>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
