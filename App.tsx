import React from 'react';
import { RESUME_DATA } from './constants';
import VoiceTour from './components/VoiceTour';

const App: React.FC = () => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="page">
      <div className="site-shell">
        <header className="top-bar">
          <div className="brand">
            <span className="brand-dot" />
            <div>
              <div className="brand-name">{RESUME_DATA.name}</div>
              <div className="brand-role">{RESUME_DATA.role}</div>
            </div>
          </div>
          <nav className="top-nav">
            <button type="button" onClick={() => scrollToSection('about')}>
              About
            </button>
            <button type="button" onClick={() => scrollToSection('projects')}>
              Projects
            </button>
            <button type="button" onClick={() => scrollToSection('experience')}>
              Experience
            </button>
            <button type="button" onClick={() => scrollToSection('contact')}>
              Contact
            </button>
          </nav>
        </header>

        <main>
          <section id="hero" className="hero">
            <div className="hero-text">
              <p className="eyebrow">Hey, I&apos;m Manogyna</p>
              <h1>
                AI/ML Engineer &amp;
                <br />
                Product SME
              </h1>
              <p className="hero-summary">{RESUME_DATA.summary}</p>

              <div className="hero-stats">
                <div className="stat">
                  <div className="stat-value">1.5+</div>
                  <div className="stat-label">Years experience</div>
                </div>
                <div className="stat">
                  <div className="stat-value">5+</div>
                  <div className="stat-label">POCs to production</div>
                </div>
                <div className="stat">
                  <div className="stat-value">4</div>
                  <div className="stat-label">Industries shipped</div>
                </div>
              </div>

              <div className="hero-actions">
                <a
                  href={`mailto:${RESUME_DATA.email}?subject=Collaboration%20Inquiry&body=Hi%20Manogyna%2C%0A%0AI%27d%20like%20to%20discuss%20a%20potential%20collaboration.%0A%0ARegards%2C`}
                  className="primary-btn"
                >
                  Contact me
                </a>
                <a href="Sai_Manogyna_Resume_v3.pdf" className="secondary-btn">
                  Download resume
                </a>
              </div>
            </div>

            <aside className="hero-aside">
              <div className="photo-card">
                <div className="photo-frame">
                  <img
                    src="/profile-photo.jpg"
                    alt="K. Sai Manogyna"
                  />
                </div>
                <div className="photo-meta">
                  <div className="photo-name">{RESUME_DATA.name}</div>
                  <div className="photo-caption">
                    Building GenAI products that feel intuitive and dependable.
                  </div>
                </div>
              </div>
            </aside>
          </section>

          <section className="trusted-strip">
            <p className="trusted-label">Worked with teams across</p>
            <div className="trusted-logos">
              <span>Nephroplus</span>
              <span>Swiggy</span>
              <span>Hindcares</span>
              <span>Vigo Care</span>
              <span>Solex</span>
              <span>NCDEX</span>
              <span>Aisin Automotive</span>
            </div>
          </section>

          <section id="about" className="about">
            <div className="about-text">
              <h2>Crafting meaningful AI products &amp; intuitive experiences</h2>
              <p>
                I bridge GenAI, workflow automation, and full‑stack engineering to ship production-ready systems—not just
                demos. From whiteboarding with customers to debugging in production, I enjoy owning the full lifecycle of
                AI products.
              </p>
            </div>

            <div className="about-grid">
              <div className="about-card">
                <h3>What I do</h3>
                <ul>
                  <li>Design GenAI architectures using LLMs, LangChain, and vector databases.</li>
                  <li>Build full-stack features in Python/Java, React, and modern APIs.</li>
                  <li>Automate document-heavy workflows with OCR and intelligent routing.</li>
                </ul>
              </div>
              <div className="about-card">
                <h3>How I work</h3>
                <ul>
                  <li>Lead client-facing requirement workshops and solution design.</li>
                  <li>Translate business language into concrete, testable technical plans.</li>
                  <li>Mentor engineers on architecture, code quality, and delivery habits.</li>
                </ul>
              </div>
            </div>
          </section>

          <section id="projects" className="projects">
            <header className="section-header">
              <h2>Selected projects</h2>
              <p>Highlights from research, internships, and production work that show how I think about applied ML.</p>
            </header>
            <div className="card-grid">
              {RESUME_DATA.projects.map((project) => (
                <article key={project.title} className="project-card">
                  <h3>{project.title}</h3>
                  <p className="project-objective">{project.objective}</p>
                  <p className="project-description">{project.description}</p>
                  <div className="chip-row">
                    {project.technologies.map((tech) => (
                      <span key={tech} className="chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="experience" className="experience">
            <header className="section-header">
              <h2>Experience</h2>
              <p>Roles that shaped how I collaborate with teams and ship AI products to real users.</p>
            </header>
            <div className="timeline">
              {RESUME_DATA.experiences.map((exp, index) => (
                <article key={`${exp.company}-${exp.role}`} className="timeline-item">
                  <div className="timeline-meta">
                    <span className="timeline-pill">{exp.period}</span>
                  </div>
                  <div className="timeline-body">
                    <h3>{exp.role}</h3>
                    <p className="timeline-company">{exp.company}</p>
                    <ul>
                      {exp.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="timeline-index">{index + 1}</div>
                </article>
              ))}
            </div>
          </section>

          <section id="education" className="education">
            <header className="section-header">
              <h2>Education</h2>
            </header>
            <div className="card-grid">
              {RESUME_DATA.education.map((edu) => (
                <article key={edu.institution} className="education-card">
                  <h3>{edu.institution}</h3>
                  <p className="edu-degree">{edu.degree}</p>
                  <p className="edu-meta">
                    {edu.period} · CGPA {edu.cgpa}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section id="contact" className="contact">
            <div className="contact-card">
              <h2>Let&apos;s collaborate</h2>
              <p>
                If you&apos;re exploring how GenAI and automation can improve your product, I&apos;d love to chat. Share a brief
                about your problem space and we&apos;ll sketch a path to production together.
              </p>
              <div className="contact-actions">
                <a
                  href={`mailto:${RESUME_DATA.email}?subject=Collaboration%20Inquiry&body=Hi%20Manogyna%2C%0A%0AI%27d%20like%20to%20discuss%20a%20potential%20collaboration.%0A%0ARegards%2C`}
                  className="primary-btn"
                >
                  Email Manogyna
                </a>
                <a
                  href={`https://wa.me/${RESUME_DATA.phone}?text=Hi%20Manogyna,%20I'd%20like%20to%20collaborate!`}
                  target="_blank"
                  rel="noreferrer"
                  className="secondary-btn"
                >
                  WhatsApp me
                </a>
              </div>
              <div className="contact-meta">
                <span>{RESUME_DATA.email}</span>
                <a href={RESUME_DATA.github} target="_blank" rel="noreferrer">
                  GitHub · manogyna6
                </a>
              </div>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <span>© {new Date().getFullYear()} {RESUME_DATA.name}</span>
          <span>Designed &amp; built with React</span>
        </footer>
      </div>
      <VoiceTour />
    </div>
  );
};

export default App;
