import { readFileSync } from 'fs';
import { join } from 'path';
import { Plain } from '../core/request.dto';

export type MockFiles = Map<string, string | Buffer>;

const DAY = (iso: string) => new Date(`${iso}T00:00:00Z`);

const PDF_BYTES = Buffer.from(
  `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 52>>stream
BT /F1 24 Tf 72 700 Td (Sample document) Tj ET
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF
`,
);

const PHOTOS = [
  'campus.webp',
  'campus-gate.webp',
  'hostel-boys.webp',
  'hostel-girls.webp',
];
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const buildMockData = () => {
  const files: MockFiles = new Map();

  const photo = (name: string) => {
    const path = `/uploads/images/mock/${name}`;
    if (!files.has(path)) {
      files.set(path, readFileSync(join(__dirname, 'images', name)));
    }
    return path;
  };
  let nextPhoto = 0;
  const picture = () => photo(PHOTOS[nextPhoto++ % PHOTOS.length]);
  const portrait = () => photo('avatar.jpeg');
  const pdf = (folder: string, name: string) => {
    const path = `/uploads/documents/${folder}/mock-${slug(name)}.pdf`;
    files.set(path, PDF_BYTES);
    return path;
  };

  const block = (fields: Plain) => ({
    text: '',
    html: '',
    image: '',
    images: [],
    side: 'left',
    cols: 3,
    ...fields,
  });
  const richBlocks = (folder: string, title: string) => [
    block({ type: 'heading', text: 'Overview' }),
    block({
      type: 'text',
      text: `${title} was a major milestone for the college.\n\nStudents and faculty worked together for several weeks to prepare, and the result reflects that effort.`,
    }),
    block({
      type: 'imagetext',
      text: 'The team received appreciation from the guests and the management committee.',
      image: picture(),
    }),
    block({
      type: 'gallery',
      text: 'Moments from the day',
      images: [1, 2, 3].map(() => picture()),
    }),
    block({
      type: 'html',
      html: '<h3>Highlights</h3><ul><li>Participation from all departments</li><li>Guest talk by industry experts</li><li>Prizes for the top teams</li></ul><table><thead><tr><th>Position</th><th>Team</th></tr></thead><tbody><tr><td>First</td><td>Team Alpha</td></tr><tr><td>Second</td><td>Team Beta</td></tr></tbody></table>',
    }),
  ];
  const simpleBlocks = (folder: string, title: string) => [
    block({
      type: 'text',
      text: `${title}.\n\nMore details will be shared soon.`,
    }),
    block({
      type: 'imagetext',
      image: picture(),
      side: 'right',
    }),
  ];
  const ordered = <T extends Plain>(rows: T[]) =>
    rows.map((row, order) => ({ ...row, order }));

  const updates = ordered(
    (
      [
        [
          'Best Polytechnic in the Northern Region',
          '2026-09-12',
          'The college was recognised as the best polytechnic in the Northern Region by a national education council.',
          150,
          true,
        ],
        [
          'ISTE Award for Best Principal',
          '2026-07-03',
          'Principal Dr. Ankush Kansal received the ISTE National Award for Best Principal in a Polytechnic College.',
          200,
          true,
        ],
        [
          'First Prize at State Technical Fest',
          '2026-03-18',
          'Our students secured first position in the state level technical competition against twenty institutes.',
          20,
          false,
        ],
        [
          '100% Campus Placement Drive',
          '2025-12-09',
          'All eligible final year students received offers during the annual campus placement drive.',
          280,
          true,
        ],
        [
          'NSS Unit Wins District Award',
          '2025-08-27',
          'The NSS unit of the college was honoured for its blood donation and tree plantation drives.',
          100,
          false,
        ],
        [
          'Faculty Teaching Excellence Award',
          '2025-05-14',
          'A faculty member was honoured for outstanding contribution to teaching and curriculum development.',
          330,
          false,
        ],
      ] as const
    ).map(([title, date, description, , rich]) => ({
      title,
      date: DAY(date),
      description,
      image: picture(),
      blocks: rich ? richBlocks('achievements', title) : [],
    })),
  );

  const events = ordered(
    (
      [
        ['College', 'Annual Technical Fest 2026', '2026-10-12', 160, true],
        ['CSE', 'Coding Contest: Code Sprint', '2026-10-05', 210, false],
        ['Mechanical', 'Workshop on CNC Programming', '2026-09-22', 15, false],
        ['Civil', 'Site Visit: Highway Construction', '2026-09-02', 60, false],
        ['College', 'Independence Day Celebration', '2026-08-15', 30, false],
        ['Electrical', 'Seminar on Solar Energy', '2026-08-06', 50, true],
        ['Architectural', 'Model Making Exhibition', '2026-07-25', 340, true],
        ['CSE', 'Two-day Hackathon', '2026-04-11', 230, true],
        [
          'Mechanical',
          'Industrial Visit to Auto Plant',
          '2026-03-04',
          40,
          true,
        ],
        ['Applied Science', 'Science Day Exhibition', '2026-02-28', 170, false],
        ['College', 'Annual Sports Meet', '2026-02-21', 90, false],
        [
          'Electrical',
          'Expert Talk: Industrial Automation',
          '2026-02-09',
          190,
          false,
        ],
        ['Civil', 'Surveying Camp', '2026-01-19', 120, false],
        ['College', 'Alumni Meet 2025', '2025-12-20', 260, true],
      ] as const
    ).map(([category, title, date, , rich]) => ({
      category,
      title,
      date: DAY(date),
      description: `${title} was held at the college campus with enthusiastic participation from students and faculty.`,
      image: picture(),
      blocks: rich
        ? richBlocks('events', title)
        : simpleBlocks('events', title),
    })),
  );

  const people: [string, string, string, string, string[], string][] = [
    [
      'Mrs. Shashi Bala',
      'CSE',
      'Head of Department',
      '2008-07-01',
      ['M.Tech', 'B.Tech'],
      '9876500101',
    ],
    [
      'Er. Rajesh Kumar',
      'CSE',
      'Lecturer',
      '2012-08-16',
      ['M.Tech', 'B.Tech'],
      '9876500102',
    ],
    ['Er. Neha Sharma', 'CSE', 'Lecturer', '2018-07-02', ['M.Tech'], 'N/A'],
    [
      'Er. Amandeep Singh',
      'CSE',
      'Guest Faculty',
      '2024-01-08',
      ['B.Tech'],
      '9876500104',
    ],
    [
      'Er. Vipin Kumar Gupta',
      'Civil',
      'Head of Department',
      '1995-06-12',
      ['M.E. Structures', 'LL.B'],
      '9876500201',
    ],
    [
      'Er. Harpreet Kaur',
      'Civil',
      'Lecturer',
      '2015-07-20',
      ['M.Tech', 'B.Tech'],
      '9876500202',
    ],
    [
      'Er. Sukhdev Singh',
      'Civil',
      'Lab Assistant',
      '2019-09-02',
      ['Diploma'],
      '9876500203',
    ],
    [
      'Er. Punjab Rai',
      'Mechanical',
      'Head of Department',
      '2001-08-01',
      ['M.Tech'],
      '9876500301',
    ],
    [
      'Er. Manpreet Singh',
      'Mechanical',
      'Lecturer',
      '2014-07-14',
      ['M.Tech', 'B.Tech'],
      '9876500302',
    ],
    [
      'Er. Gurpreet Kaur',
      'Mechanical',
      'Lecturer',
      '2021-08-09',
      ['B.Tech'],
      '9876500303',
    ],
    [
      'Dr. Anurag Joshi',
      'Electrical',
      'Head of Department',
      '2003-07-07',
      ['Ph.D', 'M.Tech'],
      '9876500401',
    ],
    [
      'Er. Simran Kaur',
      'Electrical',
      'Lecturer',
      '2016-08-22',
      ['M.Tech'],
      '9876500402',
    ],
    [
      'Er. Karan Verma',
      'Electrical',
      'Lab Assistant',
      '2022-01-17',
      ['Diploma'],
      'N/A',
    ],
    [
      'Ar. Sangeeta Goyal',
      'Architectural',
      'Head of Department',
      '2006-07-03',
      ['M.Arch'],
      '9876500501',
    ],
    [
      'Ar. Rohit Mehta',
      'Architectural',
      'Lecturer',
      '2017-07-24',
      ['B.Arch'],
      '9876500502',
    ],
    [
      'Dr. Ritu Jindal',
      'Applied Science',
      'Head of Department',
      '2004-07-05',
      ['Ph.D', 'M.Sc'],
      '9876500601',
    ],
    [
      'Dr. Pooja Kaur',
      'Applied Science',
      'Lecturer',
      '2011-08-01',
      ['Ph.D', 'M.Sc'],
      '9876500602',
    ],
    [
      'Mr. Ajay Bansal',
      'Applied Science',
      'Lecturer',
      '2019-07-15',
      ['M.Sc', 'B.Ed'],
      '9876500603',
    ],
    [
      'Mr. Balwinder Singh',
      'Admin Staff',
      'Superintendent',
      '1999-04-01',
      ['M.A.'],
      '9876500701',
    ],
    [
      'Mrs. Rajni Bala',
      'Admin Staff',
      'PA to Principal',
      '2007-05-14',
      ['B.A.'],
      '9876500702',
    ],
    [
      'Mr. Deepak Arora',
      'Admin Staff',
      'Assistant',
      '2013-09-02',
      ['B.Com'],
      '9876500703',
    ],
    [
      'Mrs. Kiran Devi',
      'Admin Staff',
      'Assistant',
      '2016-02-15',
      ['B.A.'],
      '9876500704',
    ],
    [
      'Mr. Lakhwinder Singh',
      'Admin Staff',
      'Clerk',
      '2020-11-02',
      ['12th'],
      'N/A',
    ],
    [
      'Mrs. Meenu Rani',
      'Admin Staff',
      'Assistant Librarian',
      '2010-06-21',
      ['M.Lib'],
      '9876500706',
    ],
  ];
  const faculties = ordered(
    people.map(
      ([name, department, designation, joined, education, phone], index) => {
        const teaching = department !== 'Admin Staff';
        return {
          name,
          email: `${slug(name).replace(/-/g, '.')}@tpc.ac.in`,
          phone,
          department,
          designation,
          joinedDate: DAY(joined),
          education,
          image: portrait(),
          publications:
            teaching && index % 3 === 0
              ? [
                  {
                    title: 'Low-cost IoT based monitoring system',
                    journal: 'International Journal of Engineering',
                    year: '2021',
                    link: 'https://example.com/paper-1',
                  },
                  {
                    title: 'A study of modern teaching methods',
                    journal: 'Journal of Technical Education',
                    year: '2019',
                    link: '',
                  },
                ]
              : [],
          conferences:
            teaching && index % 2 === 0
              ? [
                  {
                    title: 'Smart classrooms for diploma students',
                    conference: 'National Conference on Technical Education',
                    venue: 'Chandigarh',
                    year: '2022',
                  },
                ]
              : [],
          books:
            teaching && index % 5 === 0
              ? [
                  {
                    title: 'Basics of Engineering Practice',
                    publisher: 'Tech Publications',
                    year: '2018',
                    isbn: '978-81-0000-000-1',
                  },
                ]
              : [],
        };
      },
    ),
  );

  const galleries = ordered(
    [
      'Main Gate',
      'Campus Lawn',
      'CSE Laboratory',
      'Workshop',
      'Library',
      'Annual Function',
      'Sports Ground',
      'Hostel',
    ].map((description) => ({
      description,
      imageUrl: picture(),
    })),
  );

  const notices = ordered(
    (
      [
        ['Admission Notice 2026-27: Diploma Courses', true],
        ['Date Sheet for Mid Semester Examination', true],
        ['Scholarship Application: Last Date Extended', false],
        ['Holiday Notice: Gurpurab', false],
        ['Fee Payment Schedule, Even Semester', false],
        ['Anti-ragging Undertaking for New Students', false],
      ] as const
    ).map(([title, highlight]) => ({
      title,
      highlight,
      file: pdf('notices', title),
      originalName: `${slug(title)}.pdf`,
    })),
  );

  const DOCUMENT_TITLES: Record<string, string[]> = {
    magazines: [
      'Annual Magazine 2025',
      'Annual Magazine 2024',
      'Annual Magazine 2023',
    ],
    'mentors-list': ['Mentors List 2026-27', 'Mentors List 2025-26'],
    'forms-download': [
      'Bonafide Certificate Form',
      'Scholarship Form',
      'No Dues Form',
      'Leaving Certificate Request',
    ],
    'mandatory-disclosure': [
      'Mandatory Disclosure 2026',
      'Mandatory Disclosure 2025',
    ],
    'tpc-newsletter': [
      'Newsletter, January 2026',
      'Newsletter, July 2025',
      'Newsletter, January 2025',
    ],
    'safe-working': [
      'Safe Working Practices in Workshops',
      'Laboratory Safety Guidelines',
    ],
    eoa: ['AICTE EOA 2026-27', 'AICTE EOA 2025-26', 'AICTE EOA 2024-25'],
  };
  const sectiondocuments = Object.entries(DOCUMENT_TITLES).flatMap(
    ([section, titles]) =>
      ordered(
        titles.map((title) => ({
          section,
          title,
          file: pdf(section, title),
          originalName: `${slug(title)}.pdf`,
        })),
      ),
  );

  const committees = ordered(
    [
      ['Shri Anil Kumar', 'Chairman', 'President of the Thapar Foundation'],
      ['Shri Rakesh Mittal', 'Vice Chairman', 'Industrialist and educationist'],
      ['Dr. Ankush Kansal', 'Secretary', 'Principal of the college'],
      ['Shri Sanjay Gupta', 'Member', 'Chartered accountant'],
      ['Smt. Veena Arora', 'Member', 'Former director, technical education'],
      ['Dr. Harish Chander', 'Member', 'Professor, engineering university'],
    ].map(([name, designation, info]) => ({ name, designation, info })),
  );

  const row = (
    department: string,
    approvedIntake: number,
    avgPackage: string,
  ) => ({
    department,
    approvedIntake,
    avgPackage,
  });
  const placements = [
    {
      year: '2025',
      departments: [
        row('CSE', 120, '4.5'),
        row('Mechanical', 60, '3.6'),
        row('Civil', 60, '3.2'),
        row('Electrical', 60, '3.8'),
        row('Architectural', 30, '3.0'),
      ],
    },
    {
      year: '2024',
      departments: [
        row('CSE', 120, '4.2'),
        row('Mechanical', 60, '3.4'),
        row('Civil', 60, '3.0'),
        row('Electrical', 60, '3.5'),
      ],
    },
    {
      year: '2023',
      departments: [
        row('CSE', 120, '4.0'),
        row('Mechanical', 60, '3.3'),
        row('Electrical', 60, '3.4'),
      ],
    },
  ];

  const successstories = ordered(
    (
      [
        [
          'From Diploma to a Software Engineer at a Top Firm',
          'A CSE alumnus shares how the labs and mentors of the college shaped a career in software.',
          180,
        ],
        [
          'Starting a Construction Business After Civil Diploma',
          'A Civil alumnus built a company that now works on public roads and buildings.',
          40,
        ],
        [
          'Selected for a Central Government Job',
          'An Electrical alumna cleared the competitive exam and joined a power utility.',
          270,
        ],
        [
          'Winning a National Design Competition',
          'A student of Architectural Assistantship won a national award for a sustainable house design.',
          320,
        ],
      ] as const
    ).map(([title, description], index) => ({
      title,
      description,
      image: picture(),
      blocks: index % 2 === 0 ? richBlocks('success-stories', title) : [],
    })),
  );

  const principals = [
    {
      name: 'Dr. Ankush Kansal',
      image: photo('principal.jpg'),
      message: [
        'India today is an emerging economic power. Since the economic liberalization, industry has seen significant growth and the country has successfully leveraged its engineering skills to build a formidable manufacturing sector. The continued improvement in industrial infrastructure coupled with favourable policies and thrust from the Government are expected to help sustain the growth momentum in manufacturing.',
        'Diploma engineers with practical and skills-oriented training along with supervisory skills have a major role to ensure quality and volume of production in manufacturing sector. Thapar Polytechnic College Patiala is one of the oldest and most reputed Polytechnics of Punjab imparting technical education upto Diploma in seven branches of Engineering.',
        'Established since 1956 and co-located with the renowned Thapar University in a lush green campus, the College offers a very conducive environment for learning and overall growth. We aim to provide students with industry or job related engineering knowledge, scientific skills, sound knowledge of English to communicate in the field and ability to apply problem solving techniques.',
        'We have quality infrastructure with fully equipped workshops, labs, library, excellent sports facilities, class rooms and hostels in green and clean surroundings providing a healthy academic environment both for students and faculty. Our well qualified and dedicated faculty is focused on imparting high quality education and mentoring for the students for them to become successful technocrats and worthy citizens of our country.',
        'I am looking forward for a purposeful participation and whole hearted co-operation from students and teachers in building this institution stronger.',
      ].join('\n\n'),
    },
  ];

  const aictecourses = ordered(
    (
      [
        ['Computer Science Engineering', 120],
        ['Mechanical Engineering', 60],
        ['Civil Engineering', 60],
        ['Electrical Engineering', 60],
        ['Architectural Assistantship', 30],
        ['Applied Science (Lateral entry)', 24],
      ] as const
    ).map(([department, approvedIntake]) => ({ department, approvedIntake })),
  );

  const contacts = [
    {
      name: 'Thapar Polytechnic College',
      address: 'Bhadson Road\nPatiala, Punjab - 147001',
      phones: ['75088-55997', '0175-2393003'],
      email: 'info@tpc.ac.in',
      hours: 'Monday to Saturday, 9:00 AM to 4:00 PM',
      socials: {
        facebook:
          'https://www.facebook.com/profile.php?id=61550314207532&mibextid=ZbWKwL',
        instagram: 'https://www.instagram.com/tpc.patiala',
        linkedin: 'https://www.linkedin.com/school/thapar-polytechnic-college/',
        twitter: 'https://x.com/Tpcpatiala',
      },
    },
  ];

  const page = (fields: Plain) => ({ html: '', file: '', url: '', ...fields });
  const departments = [
    {
      key: 'cse',
      pages: [
        page({
          title: 'Laboratories',
          slug: 'laboratories',
          type: 'page',
          html: '<h2>Our laboratories</h2><p>The department has <strong>five</strong> well equipped labs.</p><ul><li>Programming lab</li><li>Networking lab</li><li>Hardware lab</li></ul><table><thead><tr><th>Lab</th><th>Systems</th></tr></thead><tbody><tr><td>Programming</td><td>40</td></tr><tr><td>Networking</td><td>30</td></tr></tbody></table>',
        }),
        page({
          title: 'Syllabus',
          slug: 'syllabus',
          type: 'pdf',
          file: pdf('departments', 'CSE syllabus'),
        }),
        page({
          title: 'PSBTE Chandigarh',
          slug: 'psbte',
          type: 'link',
          url: 'https://www.pbtechedu.com',
        }),
      ],
    },
    {
      key: 'mechanical',
      pages: [
        page({
          title: 'Workshops',
          slug: 'workshops',
          type: 'page',
          html: '<h2>Workshops</h2><p>Fitting, welding, carpentry and a CNC trainer.</p>',
        }),
        page({
          title: 'Syllabus',
          slug: 'syllabus',
          type: 'pdf',
          file: pdf('departments', 'Mechanical syllabus'),
        }),
      ],
    },
    {
      key: 'civil',
      pages: [
        page({
          title: 'Surveying Equipment',
          slug: 'surveying-equipment',
          type: 'page',
          html: '<h2>Surveying equipment</h2><p>Total stations, levels and theodolites for practicals.</p>',
        }),
        page({
          title: 'Building Bye-laws',
          slug: 'bye-laws',
          type: 'link',
          url: 'https://example.com/bye-laws',
        }),
      ],
    },
    {
      key: 'electrical',
      pages: [
        page({
          title: 'Machines Lab',
          slug: 'machines-lab',
          type: 'page',
          html: '<h2>Machines lab</h2><p>DC and AC machines with test benches.</p>',
        }),
      ],
    },
  ];

  const collections: Record<string, Plain[]> = {
    updates,
    events,
    faculties,
    galleries,
    notices,
    sectiondocuments,
    committees,
    placements,
    successstories,
    principals,
    aictecourses,
    contacts,
    departments,
  };
  return { collections, files };
};
