import { useState } from "react";
import {
  addDoc,
  collection,
  serverTimestamp
} from "firebase/firestore";
import portrait from "../../WhatsApp Image 2026-09-23 at 11.07.41 AM (1).jpeg";
import aboutPortrait from "../../WhatsApp Image 2026-09-23 at 11.07.41 AM.jpeg";
import portfolioScreenshot from "../../Screenshot 2026-10-05 043006.png";
import calculatorScreenshot from "../../Screenshot 2026-09-24 020338.png";
import cvFile from "../../cv.pdf";
import { db } from "../lib/firestore.js";
import Navbar from "../components/Navbar.jsx";
import BlogPostCard from "../components/BlogPostCard.jsx";
import usePublishedPosts from "../hooks/usePublishedPosts.js";

const projects = [
  {
    image: portfolioScreenshot,
    imageAlt: "Portfolio",
    title: "personal portfolio website",
    description: "A simple and modern personal portfolio website to showcase my skills and projects.",
    url: "https://anas585216-cmd.github.io/Anas-portfolio/",
    ariaLabel: "Open personal portfolio live demo"
  },
  {
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Shopping cart",
    title: "Shopping Cart App",
    description: "A responsive shopping cart interface for browsing products and reviewing a cart.",
    url: "https://anas585216-cmd.github.io/cart-main/",
    ariaLabel: "Open shopping cart live demo"
  },
  {
    image: calculatorScreenshot,
    imageAlt: "Calculator",
    title: "Calculator Web App",
    description: "A simple calculator built with HTML,CSS and JavaScript .",
    url: "https://anas585216-cmd.github.io/calculator-app-main--1-/",
    ariaLabel: "Open calculator live demo"
  }
];

const skills = [
  { className: "html-badge", value: <span>5</span>, name: "HTML" },
  { className: "bootstrap-badge", value: <i className="fa-solid fa-user" />, name: "Bootstrap" },
  { className: "css-badge", value: <span>3</span>, name: "Css" },
  { className: "github-badge", value: <i className="fa-brands fa-github" />, name: "Git GitHub" },
  { className: "js-badge", value: <span>JS</span>, name: "JavaScript" },
  { className: "problem-badge", value: <i className="fa-solid fa-brain" />, name: "problem solving" },
  { className: "responsive-badge", value: <i className="fa-solid fa-tablet-screen-button" />, name: "Responsive Design" },
  { className: "communication-badge", value: <i className="fa-solid fa-comment-dots" />, name: "Communication" }
];

function SocialIcons({ footer = false }) {
  return (
    <div className="social-icons">
      <a href="https://github.com/anas585216-cmd" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
        <i className="fab fa-github" />
      </a>
      <a href="mailto:anas585216@gmail.com" aria-label="Email Anas">
        <i className={footer ? "fab fa-envelope" : "fas fa-envelope"} />
      </a>
    </div>
  );
}

function Hero() {
  return (
    <section id="home" className="home">
      <div className="home-content">
        <p>Hello, I'm</p>
        <h1>Anas Musa</h1>
        <h2>Web Developer</h2>
        <p className="description">
          I&apos;m a passionate and motivated web developer with a strong interest in building modern and
          user-friendly websites. I have skills in HTML,CSS,JavaScript and I am continuously learning and
          improving my skills to become a professional web developer.
        </p>
        <div className="home-buttons">
          <a href="#projects" className="btn">
            View My Work <i className="fas fa-arrow-right" />
          </a>
          <a href={cvFile} download className="btn second-btn">
            Download CV <i className="fas fa-download" />
          </a>
        </div>
        <SocialIcons />
      </div>
      <div className="home-image">
        <div className="image-circle">
          <img src={portrait} alt="Anas Musa" />
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="about">
      <div className="section-title">
        <h2>About <span>Me</span></h2>
        <div className="line" />
      </div>
      <div className="about-container">
        <div className="about-image"><img src={aboutPortrait} alt="Anas" /></div>
        <div className="about-content">
          <p>
            I am Anas Musa, a web developer with a passion for technology and creativity. I enjoy learning new things,
            solving problems,and building websites that make a difference. I am always open to new opportunities and
            challenges that help me grow and improve my skills.
          </p>
          <div className="about-info">
            <div><i className="fas fa-user" /><strong>Name</strong><span>Anas Musa</span></div>
            <div><i className="fas fa-envelope" /><strong>Email</strong><span>anas585216@gmail.com</span></div>
            <div><i className="fas fa-location-dot" /><strong>Location</strong><span>Rwanda</span></div>
            <div><i className="fas fa-code" /><strong>Profession</strong><span>Web Developer</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <>
      <h1>My Skills</h1>
      <p>I have gained skills in the followi technologies and tools,and I am always learning more</p>
      <section id="skills" className="skills">
        <div className="skills-panel">
          {skills.map((skill) => (
            <div className="skill-item" key={skill.name}>
              <div className={`skill-badge ${skill.className}`}>{skill.value}</div>
              <span className="skill-name">{skill.name}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function EducationExperience() {
  return (
    <section id="experience" className="education-experience">
      <div className="section-title">
        <h2>Education <span>&amp; Experience</span></h2>
        <div className="line" />
      </div>
      <div className="experience-grid">
        <article className="experience-card">
          <span className="experience-label">Education | Ongoing</span>
          <h3>Self-directed Web Development</h3>
          <p>Developing practical skills in HTML, CSS, JavaScript, responsive design, and GitHub through continuous learning and hands-on work.</p>
        </article>
        <article className="experience-card">
          <span className="experience-label">Experience | Personal projects</span>
          <h3>Independent Web Developer</h3>
          <p>Building responsive websites and browser applications, including this portfolio with a Firebase-powered blog and contact form.</p>
        </article>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section id="projects" className="projects">
      <div className="section-title">
        <h2>My <span>Projects</span></h2>
        <a href="#blog">View All <i className="fas fa-arrow-right" /></a>
      </div>
      <div className="projects-container">
        {projects.map((project) => (
          <article className="project-card" key={project.title}>
            <img src={project.image} alt={project.imageAlt} />
            <div className="project-content">
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="project-tags">
                <span>HTML</span><span>CSS</span><span>JavaScript</span>
              </div>
              <a
                className="project-btn"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={project.ariaLabel}
              >
                <i className="fas fa-arrow-right" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function BlogPreview() {
  const { posts, status } = usePublishedPosts();
  return (
    <section id="blog" className="portfolio-blog-section blog-page-section">
      <div className="blog-shell">
        <div className="blog-body">
          <div className="blog-hero">
            <h2>My Blog</h2>
            <p>Ideas, Thoughts &amp; Technology</p>
            <a className="explore-btn" href="#blog-posts">
              <span>Explore Articles</span>
              <span className="arrow"><i className="fa-solid fa-arrow-right" /></span>
            </a>
          </div>
          <h2 className="blog-section-title" id="blog-posts">Latest Posts</h2>
          <div className="post-grid" aria-live="polite">
            {status === "loading" && <p className="feed-empty">Loading articles...</p>}
            {status === "error" && (
              <p className="feed-empty">Articles could not be loaded from Firebase. Please try again later.</p>
            )}
            {status === "loaded" && posts.length === 0 && (
              <p className="feed-empty">No published articles yet.</p>
            )}
            {posts.map((post) => <BlogPostCard key={post.id} post={post} />)}
          </div>
        </div>
        <footer className="blog-footer">
          <div className="footer-brand"><span className="brand-mark">A</span><span>Anas <b>Blog</b></span></div>
          <div className="footer-note">Better ideas. Bigger Dreams</div>
          <div className="blog-socials" aria-label="Social links">
            <a href="https://github.com/anas585216-cmd" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <i className="fa-brands fa-github" />
            </a>
            <a href="mailto:anas585216@gmail.com" aria-label="Email Anas">
              <i className="fa-solid fa-envelope" />
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}

function Contact() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ text: "", success: false });

  async function submitContact(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      setNotice({ text: "Please complete all fields.", success: false });
      return;
    }

    setBusy(true);
    try {
      await addDoc(collection(db, "contacts"), {
        name,
        email,
        message,
        status: "new",
        createdAt: serverTimestamp()
      });
      form.reset();
      setNotice({ text: "Your message was sent. Thank you!", success: true });
    } catch {
      setNotice({ text: "Your message could not be sent. Please try again.", success: false });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="contact" className="contact">
      <div className="section-title">
        <h2>Contact <span>Me</span></h2>
        <div className="line" />
      </div>
      <div className="contact-container">
        <div className="contact-info">
          <h3>Let&apos;s Work Together</h3>
          <p>If you have a project or an idea, feel free to contact me.</p>
          <p><i className="fas fa-envelope" /> anas585216@gmail.com</p>
          <p><i className="fas fa-phone" /> +250 793898401</p>
          <p><i className="fas fa-location-dot" /> Rwanda</p>
        </div>
        <form id="contactForm" onSubmit={submitContact}>
          <input type="text" id="name" name="name" maxLength="100" placeholder="Your Name" required />
          <input type="email" id="email" name="email" maxLength="254" placeholder="Your Email" required />
          <textarea id="message" name="message" rows="6" maxLength="5000" placeholder="Your Message" required />
          <button type="submit" className="btn" disabled={busy}>
            Send Message <i className="fas fa-paper-plane" />
          </button>
          <p className={`contact-notice${notice.success ? " is-success" : ""}`} role="status" aria-live="polite">
            {notice.text}
          </p>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <SocialIcons footer />
      <p>© <span>{new Date().getFullYear()}</span> Anas Musa. All Rights Reserved.</p>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Skills />
      <EducationExperience />
      <Projects />
      <BlogPreview />
      <Contact />
      <Footer />
    </>
  );
}
