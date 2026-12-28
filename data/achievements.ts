export interface AchievementItem {
  id: string;
  date: string;
  title: string;
  issuer: string;
  icon: "trophy" | "award";
  url?: string;
}

export const achievements: AchievementItem[] = [
  {
    id: "mongodb-associate-developer",
    date: "Apr 2026",
    title: "MongoDB Certified Associate Developer",
    issuer: "MongoDB",
    icon: "award",
    url: "/certificates/mongodb-associate-developer.pdf",
  },
  {
    id: "ibm-computer-vision",
    date: "May 2026",
    title: "Introduction to Computer Vision and Image Processing",
    issuer: "IBM",
    icon: "award",
    url: "/certificates/ibm-computer-vision.pdf",
  },
  {
    id: "nlp-classification-vector-spaces",
    date: "Jul 2026",
    title: "Natural Language Processing with Classification and Vector Spaces",
    issuer: "DeepLearning.AI",
    icon: "award",
    url: "/certificates/deeplearning-ai-nlp.pdf",
  },
  {
    id: "leetcode-striver-a2z",
    date: "Ongoing",
    title: "Active DSA & LeetCode Practice (Striver's A2Z Sheet)",
    issuer: "LeetCode",
    icon: "trophy",
    url: "https://leetcode.com/u/Sarvani_Vadavalli/",
  },
];
