export const MAIN_MENU = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about" },
  {
    key: "institution",
    label: "Institution",
    items: [
      { label: "Principal", to: "/principal" },
      { label: "Faculty", to: "/faculty" },
      { label: "Management Committee", to: "/managing-committee" },
      { label: "Admin Staff", to: "/admin-staff" },
    ],
  },
  {
    key: "academics",
    label: "Academics",
    items: [
      { label: "Admission", to: "/admission" },
      { label: "Hostel", to: "/hostel" },
      { label: "Library", to: "/library" },
      { label: "Placements", to: "/placements" },
      { label: "AICTE Approved Courses", to: "/aicte-courses" },
    ],
  },
  {
    key: "departments",
    label: "Departments",
    items: [
      { label: "Applied Science", to: "/applied-science" },
      { label: "Architectural Assistantship", to: "/architectural" },
      { label: "Computer Science & Engineering", to: "/cse" },
      { label: "Civil Engineering", to: "/civil" },
      { label: "Electrical Engineering", to: "/electrical" },
      { label: "Mechanical Engineering", to: "/mechanical" },
    ],
  },
  { label: "Gallery", to: "/gallery" },
];

export const MOBILE_EXTRA_LINKS = [
  { label: "Admission Enquiry", to: "/contact", highlight: true },
  {
    label: "Online Fee Payment",
    to: "https://forms.eduqfix.com/thaperolform/add",
    external: true,
    highlight: true,
  },
  { label: "College Magazine", to: "/magazines" },
  { label: "List of Mentors", to: "/mentors-list" },
  { label: "Forms Download", to: "/forms-download" },
  { label: "Mandatory Disclosure", to: "/mandatory-disclosure" },
  { label: "Extension of Approval (EOA)", to: "/eoa" },
  { label: "TPC Newsletter", to: "/tpc-newsletter" },
  { label: "Safe Working Environment", to: "/safe-working-environment" },
];
