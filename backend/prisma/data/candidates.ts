/** Demo seed emails use this domain so re-runs can safely replace only demo rows. */
export const DEMO_EMAIL_DOMAIN = '@demo.ats-lab.local';

export type DemoEducationSeed = {
  institution: string;
  degree: string;
  startDate: Date;
  endDate: Date | null;
};

export type DemoExperienceSeed = {
  company: string;
  position: string;
  startDate: Date;
  endDate: Date | null;
  current: boolean;
};

export type DemoCandidateSeed = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  cvFilePath: string;
  education: DemoEducationSeed[];
  experience: DemoExperienceSeed[];
};

const d = (iso: string): Date => new Date(iso);

export const demoCandidates: DemoCandidateSeed[] = [
  {
    firstName: 'John',
    lastName: 'Doe',
    email: `john.doe${DEMO_EMAIL_DOMAIN}`,
    phone: '+1 415 555 0101',
    address: 'San Francisco, CA, USA',
    cvFilePath: '/uploads/cvs/john-doe-cv.pdf',
    education: [
      {
        institution: 'Stanford University',
        degree: 'B.S. Computer Science',
        startDate: d('2012-09-01'),
        endDate: d('2016-06-15'),
      },
      {
        institution: 'UC Berkeley',
        degree: 'M.S. Software Engineering',
        startDate: d('2016-09-01'),
        endDate: d('2018-05-20'),
      },
    ],
    experience: [
      {
        company: 'Stripe',
        position: 'Senior Software Engineer',
        startDate: d('2020-03-01'),
        endDate: null,
        current: true,
      },
      {
        company: 'Airbnb',
        position: 'Software Engineer',
        startDate: d('2018-07-01'),
        endDate: d('2020-02-28'),
        current: false,
      },
    ],
  },
  {
    firstName: 'María',
    lastName: 'García',
    email: `maria.garcia${DEMO_EMAIL_DOMAIN}`,
    phone: '+34 612 345 678',
    address: 'Madrid, Spain',
    cvFilePath: '/uploads/cvs/maria-garcia-cv.pdf',
    education: [
      {
        institution: 'Universidad Complutense de Madrid',
        degree: 'Grado en Ingeniería Informática',
        startDate: d('2018-09-01'),
        endDate: d('2022-06-30'),
      },
    ],
    experience: [
      {
        company: 'Cabify',
        position: 'Junior Frontend Developer',
        startDate: d('2022-09-01'),
        endDate: null,
        current: true,
      },
      {
        company: 'Telefónica',
        position: 'Frontend Intern',
        startDate: d('2021-07-01'),
        endDate: d('2022-08-31'),
        current: false,
      },
    ],
  },
  {
    firstName: 'Alex',
    lastName: 'Chen',
    email: `alex.chen${DEMO_EMAIL_DOMAIN}`,
    phone: '+65 9123 4567',
    address: 'Singapore',
    cvFilePath: '/uploads/cvs/alex-chen-cv.docx',
    education: [
      {
        institution: 'National University of Singapore',
        degree: 'BBA, Business Administration',
        startDate: d('2010-08-01'),
        endDate: d('2014-05-15'),
      },
    ],
    experience: [
      {
        company: 'Grab',
        position: 'Product Manager',
        startDate: d('2019-01-15'),
        endDate: null,
        current: true,
      },
      {
        company: 'Shopee',
        position: 'Associate Product Manager',
        startDate: d('2016-06-01'),
        endDate: d('2018-12-20'),
        current: false,
      },
      {
        company: 'Deloitte',
        position: 'Business Analyst',
        startDate: d('2014-07-01'),
        endDate: d('2016-05-30'),
        current: false,
      },
    ],
  },
  {
    firstName: 'Sofia',
    lastName: 'Andersson',
    email: `sofia.andersson${DEMO_EMAIL_DOMAIN}`,
    phone: '+46 70 123 4567',
    address: 'Stockholm, Sweden',
    cvFilePath: '/uploads/cvs/sofia-andersson-cv.pdf',
    education: [
      {
        institution: 'KTH Royal Institute of Technology',
        degree: 'M.Sc. Machine Learning',
        startDate: d('2015-09-01'),
        endDate: d('2017-06-10'),
      },
      {
        institution: 'Uppsala University',
        degree: 'B.Sc. Mathematics',
        startDate: d('2012-09-01'),
        endDate: d('2015-06-05'),
      },
    ],
    experience: [
      {
        company: 'Spotify',
        position: 'Data Scientist',
        startDate: d('2018-02-01'),
        endDate: null,
        current: true,
      },
    ],
  },
  {
    firstName: 'James',
    lastName: 'Okafor',
    email: `james.okafor${DEMO_EMAIL_DOMAIN}`,
    phone: '+234 803 123 4567',
    address: 'Lagos, Nigeria',
    cvFilePath: '/uploads/cvs/james-okafor-cv.pdf',
    education: [
      {
        institution: 'University of Lagos',
        degree: 'B.Sc. Computer Engineering',
        startDate: d('2011-09-01'),
        endDate: d('2015-07-20'),
      },
    ],
    experience: [
      {
        company: 'Andela',
        position: 'DevOps Engineer',
        startDate: d('2019-05-01'),
        endDate: null,
        current: true,
      },
      {
        company: 'Flutterwave',
        position: 'Site Reliability Engineer',
        startDate: d('2016-08-01'),
        endDate: d('2019-04-30'),
        current: false,
      },
    ],
  },
];

export const demoCandidateEmails = demoCandidates.map((c) => c.email);
