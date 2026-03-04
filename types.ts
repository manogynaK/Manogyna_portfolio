
export interface Project {
  title: string;
  objective: string;
  technologies: string[];
  description: string;
}

export interface Experience {
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface Education {
  institution: string;
  degree: string;
  cgpa: string;
  period: string;
}

export interface PortfolioData {
  name: string;
  role: string;
  email: string;
  phone: string;
  github: string;
  summary: string;
  projects: Project[];
  experiences: Experience[];
  education: Education[];
  skills: string[];
}
