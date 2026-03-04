
import { PortfolioData } from './types';

// Structured data mapped from Sai Manogyna's latest resume
export const RESUME_DATA: PortfolioData = {
  name: 'K. Sai Manogyna',
  role: 'AI/ML Engineer',
  email: 'manogyna.kakarlaparthi@gmail.com',
  phone: '919652375108',
  github: 'https://github.com/manogyna6',
  summary:
    'Customer-facing Product SME and full-stack AI engineer with 1.5+ years of experience converting GenAI and workflow automation POCs into production deployments across healthcare, food-tech, automotive, and fintech.',
  skills: [
    'Python',
    'Java',
    'JavaScript',
    'React',
    'Spring Boot',
    'Flutter',
    'LLMs (LLaMA, GPT-4)',
    'LangChain',
    'OpenAI APIs',
    'RAG Pipelines',
    'Vector DBs (Pinecone, ChromaDB)',
    'Azure Cognitive Services (OCR)',
    'Google Maps API',
    'Firebase Firestore'
  ],
  projects: [
    {
      title: 'Emotale — Real-Time Emotion-Driven Story Generator',
      objective:
        'GenAI application that detects user emotion via webcam in real time and generates personalised stories using LLaMA.',
      technologies: ['Python', 'LLaMA (Hugging Face)', 'Emotion Recognition', 'Gradio'],
      description:
        'Built an end-to-end pipeline that combines computer vision–based emotion detection with LLM-based story generation and exposes it through a Gradio web interface.'
    },
    {
      title: 'Lead Time Prediction — Vizag Steel Plant',
      objective:
        'Regression model to predict procurement lead times for products and raw materials from historical operational data.',
      technologies: ['Linear Regression', 'One Hot Encoding', 'Feature Engineering', 'Scikit-learn'],
      description:
        'Designed features from production and procurement logs to help planners anticipate delays and optimise ordering schedules.'
    },
    {
      title: 'Water Quality & Potability Prediction',
      objective:
        'Classify water potability using ensemble ML methods based on multi-parameter sensor measurements.',
      technologies: ['LightGBM', 'Random Forest', 'Python'],
      description:
        'Implemented an ensemble pipeline with feature importance analysis to highlight which parameters drive unsafe water conditions.'
    },
    {
      title: 'Text-to-Image Generator',
      objective:
        'Stable Diffusion–powered image synthesis tool for high-quality text-to-image generation.',
      technologies: ['Stable Diffusion', 'Python', 'Gradio'],
      description:
        'Wrapped diffusion model configuration in a simple Gradio UI, enabling interactive exploration of prompts, guidance scales, and sampling strategies.'
    },
    {
      title: 'Ecommerce Mobile App — Flutter',
      objective:
        'Full-featured pizza ordering app with real-time database, state management, and payments.',
      technologies: ['Flutter', 'Dart', 'Firebase Firestore'],
      description:
        'Implemented browsing, cart, and checkout flows with provider-based state management and Firestore-backed persistence for a smooth mobile ordering experience.'
    }
  ],
  experiences: [
    {
      role: 'Product SME (Subject Matter Expert)',
      company: 'Amoga Software Pvt. Ltd.',
      period: 'Jan 2026 – Present',
      highlights: [
        'Sole technical authority across active client implementations, owning solution architecture, code quality, and delivery.',
        'Lead client-facing requirement workshops, solution design sessions, and go-live demonstrations across multiple domains.'
      ]
    },
    {
      role: 'Product Engineer',
      company: 'Amoga Software Pvt. Ltd.',
      period: 'Sep 2024 – Jan 2026',
      highlights: [
        'Delivered GenAI-powered and workflow automation solutions for clients like Nephroplus, Swiggy, Hindcares, Vigo Care, Solex, NCDEX, and Aisin Automotive.',
        'Drove 5–6 POC-to-production conversions through on-site go-live support and iterative delivery.'
      ]
    },
    {
      role: 'Graduate Engineering Trainee',
      company: 'Hexaware Technologies',
      period: 'Dec 2023 – Sep 2024',
      highlights: [
        'Built full-stack web applications using Java, Spring Boot, and ReactJS across multiple sprints.',
        'Designed and consumed REST APIs and worked with relational databases as part of enterprise projects.'
      ]
    },
    {
      role: 'Machine Learning Intern',
      company: 'Pantech Technologies / Vizag Steel Plant',
      period: 'Aug 2021 – Oct 2021',
      highlights: [
        'Implemented spam detection and supervised ML mini-projects as a first exposure to applied ML.',
        'Collaborated with engineers in a large-scale manufacturing environment.'
      ]
    }
  ],
  education: [
    {
      institution: 'Madanapalle Institute of Technology & Science',
      degree: 'B.Tech — Computer Science & Engineering (Artificial Intelligence)',
      cgpa: '9.13 / 10',
      period: '2020 – 2024'
    },
    {
      institution: 'Sri Chaitanya Junior College',
      degree: 'Intermediate — AP State Board',
      cgpa: '9.3 / 10',
      period: '2018 – 2020'
    }
  ]
};
