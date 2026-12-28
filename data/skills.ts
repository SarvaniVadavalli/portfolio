export interface SkillItem {
  name: string;
  usedIn?: string;
}

export interface SkillGroup {
  category: string;
  command: string;
  items: SkillItem[];
}

export const skillGroups: SkillGroup[] = [
  {
    category: "languages",
    command: "ls languages/",
    items: [
      { name: "Python", usedIn: "DocuMind · Deepfake Detection" },
      { name: "JavaScript", usedIn: "UniMeet" },
      { name: "C" },
      { name: "C++" },
      { name: "SQL" },
      { name: "HTML/CSS" },
    ],
  },
  {
    category: "web",
    command: "ls web/",
    items: [
      { name: "React", usedIn: "DocuMind · UniMeet" },
      { name: "FastAPI", usedIn: "DocuMind" },
      { name: "Node.js", usedIn: "UniMeet" },
      { name: "Express.js", usedIn: "UniMeet" },
      { name: "Tailwind CSS", usedIn: "UniMeet" },
      { name: "REST APIs", usedIn: "DocuMind · UniMeet" },
      { name: "MongoDB", usedIn: "DocuMind · UniMeet" },
      { name: "MySQL" },
    ],
  },
  {
    category: "ml / ai",
    command: "ls ml / ai/",
    items: [
      { name: "TensorFlow", usedIn: "Deepfake Detection" },
      { name: "Keras", usedIn: "Deepfake Detection" },
      { name: "scikit-learn" },
      { name: "OpenCV", usedIn: "Deepfake Detection" },
      { name: "NumPy" },
      { name: "RAG", usedIn: "DocuMind" },
      { name: "Vector Search", usedIn: "DocuMind" },
    ],
  },
  {
    category: "tools",
    command: "ls tools/",
    items: [
      { name: "Git" },
      { name: "GitHub" },
      { name: "Postman" },
      { name: "Streamlit", usedIn: "Deepfake Detection" },
    ],
  },
];
