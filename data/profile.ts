export interface ProfileData {
  name: string;
  shortName: string;
  handle: string;
  heading: string;
  role: string;
  intro: string;
  status: string;
  location: string;
  timezone: string;
  photo: {
    src: string | null;
    alt: string;
    filename: string;
  };
  currentlyBuilding: string;
  links: {
    github: string;
    linkedin: string;
    leetcode: string;
    email: string;
    resume: string;
  };
  handles: {
    github: string;
    leetcode: string;
  };
}

export const profile: ProfileData = {
  name: "Sarvani Vadavalli",
  shortName: "Sarvani",
  handle: "sarvani@portfolio",
  heading: "Hi, I'm Sarvani.",
  role: "I build software that works end to end, from the database to the model.",
  intro:
    "I'm a B.Tech CSE student at SRM University AP. I like turning messy, real problems into working software: a faculty booking platform, a deepfake detector, a hospital system. Lately I'm working out how to make ML feel less like a black box.",
  status: "open to internships",
  location: "Hyderabad, IN",
  timezone: "IST (UTC+5:30)",
  photo: {
    src: "/sarvani.jpg",
    alt: "Sarvani Vadavalli",
    filename: "sarvani.jpg",
  },
  // TODO: Replace with what you are currently building
  currentlyBuilding: "[TODO: current project]",
  links: {
    github: "https://github.com/SarvaniVadavalli",
    linkedin: "https://www.linkedin.com/in/sarvani-vadavalli-94a501324/",
    leetcode: "https://leetcode.com/u/Sarvani_Vadavalli/",
    email: "sarvani.vadavalli@gmail.com",
    resume: "/resume.pdf",
  },
  handles: {
    github: "SarvaniVadavalli",
    leetcode: "Sarvani_Vadavalli",
  },
};
