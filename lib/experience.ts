type Experience = {
  company: string;
  role: string;
  period: string;
  employment?: string;
  location?: string;
  description?: string;
  highlights?: string[];
};

export const solvevareExperience: Experience = {
    company: "solvevare",
    role: "Full Stack Developer",
    period: "Feb 2025 – Present",
    employment: "Full-time",
    location: "On-site",
    description: "Leading the development of scalable MERN applications and AI-powered systems. Specialized in high-performance backend architecture and production-ready deployments.",
    highlights: [
      "Worked with Python and React.js",
      "Integrated secure payment systems (Stripe & Authorize.Net)",
      "Built real-time calling systems using Twilio VoIP APIs",
      "Managed cloud infrastructure and storage using AWS S3",
      "Deployed and managed production environments on Hostinger VPS"
    ]
};

export const education: Experience = {
    company: "Education",
    role: "Software Engineering Student",
    period: "2021 - 2025",
    description: "Studied software engineering with a focus on AI, web technologies, and cloud computing.",
    highlights: [
      "Leader in local tech communities (GDG Cloud Islamabad)",
      "Focused on MERN Stack and Mobile App Development"
    ]
};

export const workExperiences: Experience[] = [
  solvevareExperience,
  {
    company: "Upwork",
    role: "Freelance Web Developer",
    period: "Aug 2024 – Present",
    location: "Karachi, Sindh, Pakistan · Remote",
    description: "Take on web development projects for clients through Upwork, alongside my full-time engineering role.",
  },
  {
    company: "solvevare",
    role: "Designer & Developer",
    period: "Jan 2025 – Mar 2025",
    description: "Worked across design and development at solvevare. This role overlapped with the start of my full-stack engineering work in February 2025.",
  },
  {
    company: "Self-Employed",
    role: "Freelance Designer",
    period: "Jan 2024 – Aug 2025",
    employment: "Part-time",
    location: "Karachi, Sindh, Pakistan · Remote",
    description: "Took on independent design projects for clients while building my web development practice.",
  },
];

export const experiences = [...workExperiences, education];
