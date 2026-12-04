import {
  Home,
  Users,
  Calendar,
  Trophy,
  Rocket,
  Image,
  BarChart4,
  Bell,
  FileText,
  GraduationCap,
  BookOpenCheck,
  Phone,
  Building2,
} from "lucide-react";

export const NAV_ITEMS = [
  { key: "dashboard", name: "Dashboard", to: "/", icon: Home },

  { key: "notices", name: "Notices", to: "/notices", icon: Bell, color: "text-red-600 bg-red-100" },
  {
    key: "documents",
    name: "Documents",
    to: "/documents",
    icon: FileText,
    color: "text-teal-600 bg-teal-100",
  },
  {
    key: "events",
    name: "Events",
    to: "/events",
    icon: Calendar,
    color: "text-purple-600 bg-purple-100",
  },
  {
    key: "achievements",
    name: "Achievements",
    to: "/achievements",
    icon: Trophy,
    color: "text-orange-600 bg-orange-100",
  },
  {
    key: "gallery",
    name: "Gallery",
    to: "/gallery",
    icon: Image,
    color: "text-sky-600 bg-sky-100",
  },
  {
    key: "successStories",
    name: "Success Stories",
    to: "/success-stories",
    icon: Rocket,
    color: "text-indigo-600 bg-indigo-100",
  },

  {
    key: "faculty",
    name: "Faculty List",
    to: "/faculty",
    icon: Users,
    color: "text-green-600 bg-green-100",
  },
  {
    key: "placements",
    name: "Placements",
    to: "/placements",
    icon: BarChart4,
    color: "text-emerald-600 bg-emerald-100",
  },
  {
    key: "departments",
    name: "Departments",
    to: "/departments",
    icon: Building2,
    color: "text-stone-600 bg-stone-100",
  },
  {
    key: "aicteCourses",
    name: "AICTE Courses",
    to: "/aicte-courses",
    icon: BookOpenCheck,
    color: "text-cyan-600 bg-cyan-100",
  },

  {
    key: "principal",
    name: "Principal",
    to: "/principal",
    icon: GraduationCap,
    color: "text-amber-600 bg-amber-100",
  },
  {
    key: "committee",
    name: "Managing Committee",
    to: "/managing-committee",
    icon: Users,
    color: "text-yellow-600 bg-yellow-100",
  },
  {
    key: "contact",
    name: "Contact",
    to: "/contact",
    icon: Phone,
    color: "text-slate-600 bg-slate-100",
  },
];

export const PAGES = Object.fromEntries(NAV_ITEMS.map((item) => [item.key, item]));
