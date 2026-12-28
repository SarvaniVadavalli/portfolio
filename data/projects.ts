export interface ProjectOutputData {
  status: string;
  stack: string[];
  highlight: string;
}

export interface ProjectItem {
  id: string;
  filename: string;
  year: string;
  title: string;
  description: string;
  stack: string[];
  repo: string;
  live: string;
  output: ProjectOutputData;
}

export const projects: ProjectItem[] = [
  {
    id: "documind",
    filename: "documind.json",
    year: "Dec 2026",
    title: "DocuMind",
    description:
      "Full-stack RAG app where users upload up to 5 PDFs and get answers with filename and page citations.",
    stack: [
      "Python",
      "FastAPI",
      "React",
      "MongoDB Atlas Vector Search",
      "Voyage AI",
      "Groq",
    ],
    // DocuMind GitHub & live Render URLs
    repo: "https://github.com/SarvaniVadavalli/DocuMind",
    live: "https://documind-a7ll.onrender.com",
    output: {
      status: "deployed",
      stack: ["Python", "FastAPI", "React", "MongoDB Atlas", "Voyage AI", "Groq"],
      highlight:
        "PyMuPDF chunking, voyage-4 embeddings, retrieval distance threshold ('I don't know' fallback), JWT & Argon2 auth.",
    },
  },
  {
    id: "deepfake-image-detection",
    filename: "deepfake-detector.json",
    year: "May 2026",
    title: "Deepfake Image Detection",
    description:
      "Image deepfake detector pairing MTCNN face extraction with a MobileNetV2 transfer-learning classifier, CLI, and Streamlit web app.",
    stack: ["Python", "TensorFlow", "Keras", "MTCNN", "OpenCV", "Streamlit"],
    repo: "https://github.com/SarvaniVadavalli/DeepFake-Detection-System",
    live: "",
    output: {
      status: "completed",
      stack: ["TensorFlow", "Keras", "MTCNN", "OpenCV", "Streamlit"],
      highlight:
        "78.2% validation accuracy and 0.87 ROC-AUC on the 140k Real and Fake Faces dataset, tested with pytest.",
    },
  },
  {
    id: "unimeet",
    filename: "unimeet.json",
    year: "Feb 2026",
    title: "UniMeet",
    description:
      "Full-stack faculty appointment platform with role-based dashboards, JWT authentication, and atomic double-booking prevention.",
    stack: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "Render"],
    repo: "https://github.com/SarvaniVadavalli/UniMeet",
    live: "https://unimeet-vkcn.onrender.com",
    output: {
      status: "deployed",
      stack: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
      highlight:
        "Atomic slot claiming + partial unique index in MongoDB to prevent double-booking, with .ics calendar export.",
    },
  },
];
