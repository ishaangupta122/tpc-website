import HeroSection from "../components/HeroSection";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useFaculty } from "../hooks/useResources";

const LIBRARIAN_MESSAGE = [
  "The library is open to all students and staff. Browse the shelves freely, and ask at the desk if you need help finding a book or journal.",
];

const LibraryPage = () => {
  const { data: staff } = useFaculty();
  const faculty = staff.find((member) =>
    (member.designation || "").toLowerCase().includes("librarian")
  );
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Library", href: "/library" },
  ];

  return (
    <>
      <HeroSection imageUrl="/campus-gate.webp" title="College Library" breadcrumbs={breadcrumbs} />

      <div className="bg-white">
        <div className="site-container py-10 md:py-14">
          <h1 className="page-title mb-6">
            Inside TPC&apos;s <span className="text-black">Library</span>
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-4 text-gray-700 leading-7">
              <p className="text-lg text-gray-900">
                The library is a temple of learning and a lighthouse in the spread of knowledge.
              </p>
              <p>
                It follows an open access system, an uncommon feature compared to the closed shelf
                system used by other polytechnics in the Northern Region.
              </p>
              <p>
                The collection is updated regularly with the latest editions of books, technical and
                non-technical magazines, and journals covering all branches of study. The Student
                Aid Books facility supports a large number of students every year.
              </p>
              <p>
                Run by an Assistant Librarian and an attendant, the library serves staff and
                students alike, and many students visit every day to study in their fields.
              </p>
            </div>

            {faculty && (
              <section className="lg:col-span-5">
                <div className="relative mt-14 rounded-xl bg-gray-50 p-6 pt-16 sm:p-8 lg:mt-16">
                  <img
                    src={faculty.image || "/avatar.jpeg"}
                    alt={faculty.name}
                    className="absolute left-1/2 top-0 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-white object-cover object-top shadow-md ring-2 ring-green-800 sm:left-auto sm:right-8 sm:h-32 sm:w-32 sm:translate-x-0"
                    loading="lazy"
                  />
                  <div className="text-center sm:pr-36 sm:text-left">
                    <h3 className="card-title">{faculty.name}</h3>
                    <p className="text-sm font-medium">({faculty.designation || "Librarian"})</p>
                    <Link
                      to={`/faculty/${faculty._id}`}
                      className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-emerald-800 hover:underline">
                      View profile
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="mt-4 space-y-3 text-sm text-gray-600 text-justify">
                    {LIBRARIAN_MESSAGE.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default LibraryPage;
