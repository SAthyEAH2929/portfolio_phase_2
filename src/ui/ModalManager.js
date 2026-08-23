/**
 * Modal Manager Module
 * Handles opening, rendering, and closing accessible modals for
 * About, Projects, Skills, and Contact sections.
 */

import { portfolioData } from '../data/portfolioData.js';
import { soundManager } from '../audio/SoundManager.js';

export class ModalManager {
  constructor() {
    this.modalBackdrop = document.getElementById('modal-backdrop');
    this.modalContainer = document.getElementById('modal-container');
    this.modalContent = document.getElementById('modal-content');
    this.modalCloseBtn = document.getElementById('modal-close-btn');

    this.isOpen = false;
    this.currentModalId = null;

    this.initEventListeners();
  }

  initEventListeners() {
    if (this.modalCloseBtn) {
      this.modalCloseBtn.addEventListener('click', () => this.close());
    }

    if (this.modalBackdrop) {
      this.modalBackdrop.addEventListener('click', (e) => {
        if (e.target === this.modalBackdrop) {
          this.close();
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  open(type, extraData = {}) {
    this.isOpen = true;
    this.currentModalId = type;
    soundManager.playInteract();

    let html = '';

    switch (type) {
      case 'home':
        html = this.renderHomeContent();
        break;
      case 'about':
        html = this.renderAboutContent();
        break;
      case 'projects':
        html = this.renderProjectsContent(extraData.projectId);
        break;
      case 'project':
        html = this.renderSingleProjectContent(extraData.projectId);
        break;
      case 'skills':
        html = this.renderSkillsContent();
        break;
      case 'contact':
        html = this.renderContactContent();
        break;
      default:
        html = this.renderAboutContent();
    }

    this.modalContent.innerHTML = html;
    this.modalBackdrop.classList.remove('hidden');
    this.modalBackdrop.classList.add('visible');

    // Attach internal modal handlers (e.g. contact form, copy buttons, project tabs)
    this.attachModalHandlers(type);
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.currentModalId = null;
    soundManager.playClick();

    this.modalBackdrop.classList.remove('visible');
    setTimeout(() => {
      if (!this.isOpen) {
        this.modalBackdrop.classList.add('hidden');
        this.modalContent.innerHTML = '';
      }
    }, 280);
  }

  // ==========================================
  // MODAL RENDERERS
  // ==========================================

  renderHomeContent() {
    const { personal } = portfolioData;
    return `
      <div class="modal-section-header">
        <span class="modal-badge">🏕️ Welcome Plaza</span>
        <h2>${personal.name}</h2>
        <p class="modal-subtitle">${personal.title} — ${personal.subtitle}</p>
      </div>

      <div class="modal-body-text">
        <p>${personal.tagline}</p>
        <div class="quick-stat-cards">
          <div class="stat-card">
            <span class="stat-num">🎮 Unity & C#</span>
            <span class="stat-label">Core Specialization</span>
          </div>
          <div class="stat-card">
            <span class="stat-num">🚀 2D & 3D</span>
            <span class="stat-label">Game Development</span>
          </div>
          <div class="stat-card">
            <span class="stat-num">📍 Namakkal, IN</span>
            <span class="stat-label">B.Tech IT (2023–2027)</span>
          </div>
        </div>
      </div>

      <div class="modal-actions-row">
        <button class="btn btn-primary" onclick="window.portfolioApp.openModal('about')">📖 Read Bio & Background</button>
        <button class="btn btn-secondary" onclick="window.portfolioApp.openModal('projects')">🕹️ Explore Projects</button>
      </div>
    `;
  }

  renderAboutContent() {
    const { personal, certifications } = portfolioData;
    return `
      <div class="modal-section-header">
        <span class="modal-badge">🏠 Developer Profile</span>
        <h2>About Sathya Narayanan B</h2>
        <p class="modal-subtitle">${personal.title} | ${personal.location}</p>
      </div>

      <div class="modal-body-scroll">
        <div class="about-bio-card">
          <h3>Professional Summary</h3>
          ${personal.bio.map(para => `<p>${para}</p>`).join('')}
        </div>

        <div class="education-card">
          <div class="card-icon">🎓</div>
          <div class="card-details">
            <h3>${personal.education.degree}</h3>
            <p class="inst-name">${personal.education.institution}</p>
            <span class="date-badge">${personal.education.period} • ${personal.education.location}</span>
          </div>
        </div>

        <div class="cert-section">
          <h3>Certifications & Milestones</h3>
          <div class="cert-grid">
            ${certifications.map(c => `
              <div class="cert-item">
                <div class="cert-title">🏆 ${c.title}</div>
                <div class="cert-meta">${c.issuer} (${c.year})</div>
                <div class="cert-desc">${c.highlight}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="modal-actions-row">
        <button class="btn btn-primary" onclick="window.portfolioApp.openModal('skills')">🌿 View Technical Skills</button>
        <button class="btn btn-secondary" onclick="window.portfolioApp.openModal('contact')">📮 Get In Touch</button>
      </div>
    `;
  }

  renderProjectsContent(selectedProjectId) {
    const { projects } = portfolioData;

    return `
      <div class="modal-section-header">
        <span class="modal-badge">🎮 Showcase Arcade</span>
        <h2>Featured Game Projects</h2>
        <p class="modal-subtitle">Unity 3D & 2D titles, gameplay mechanics, and technical prototypes</p>
      </div>

      <div class="projects-grid-container">
        ${projects.map(p => `
          <div class="project-card ${selectedProjectId === p.id ? 'highlight' : ''}" data-project-id="${p.id}">
            <div class="project-card-header" style="border-top: 4px solid ${p.accentColor}">
              <span class="badge" style="background: ${p.accentColor}22; color: ${p.accentColor};">${p.badge}</span>
              <h3>${p.title}</h3>
            </div>
            <p class="project-desc">${p.shortDesc}</p>
            <div class="project-tags">
              ${p.technologies.slice(0, 4).map(t => `<span class="tech-tag">${t}</span>`).join('')}
              ${p.technologies.length > 4 ? `<span class="tech-tag">+${p.technologies.length - 4} more</span>` : ''}
            </div>
            <button class="btn btn-outline btn-sm view-project-btn" data-project-id="${p.id}">
              Inspect Mechanics & Details →
            </button>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderSingleProjectContent(projectId) {
    const project = portfolioData.projects.find(p => p.id === projectId) || portfolioData.projects[0];

    return `
      <div class="modal-section-header">
        <span class="modal-badge" style="background: ${project.accentColor}22; color: ${project.accentColor};">
          ${project.badge}
        </span>
        <h2>${project.title}</h2>
        <p class="modal-subtitle">${project.status}</p>
      </div>

      <div class="modal-body-scroll">
        <div class="project-detail-desc">
          <h3>Overview & Vision</h3>
          <p>${project.fullDesc}</p>
        </div>

        <div class="project-tech-section">
          <h3>Engine & Technologies</h3>
          <div class="project-tags">
            ${project.technologies.map(t => `<span class="tech-tag highlight">${t}</span>`).join('')}
          </div>
        </div>

        <div class="project-highlights-section">
          <h3>Key Features & Implemented Systems</h3>
          <ul class="feature-bullets">
            ${project.highlights.map(h => `<li><strong>✦</strong> ${h}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="modal-actions-row">
        <button class="btn btn-secondary" onclick="window.portfolioApp.openModal('projects')">← Back to All Projects</button>
        <a href="${project.links.github}" target="_blank" class="btn btn-primary">🔗 View GitHub Repository</a>
      </div>
    `;
  }

  renderSkillsContent() {
    const { skillCategories } = portfolioData;

    return `
      <div class="modal-section-header">
        <span class="modal-badge">🌿 Botanical Garden</span>
        <h2>Skills & Technical Proficiency</h2>
        <p class="modal-subtitle">Tools, languages, and systems developed through hands-on game design</p>
      </div>

      <div class="skills-categories-grid">
        ${skillCategories.map(cat => `
          <div class="skill-category-card">
            <div class="category-title">
              <span>${cat.icon}</span>
              <h3>${cat.name}</h3>
            </div>
            <div class="skills-list">
              ${cat.skills.map(s => `
                <div class="skill-row">
                  <div class="skill-row-top">
                    <span class="skill-name">${s.name}</span>
                    <span class="skill-level">${s.level}</span>
                  </div>
                  <div class="skill-bar-track">
                    <div class="skill-bar-fill" style="width: ${s.progress}%"></div>
                  </div>
                  <p class="skill-desc">${s.desc}</p>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="modal-actions-row">
        <button class="btn btn-primary" onclick="window.portfolioApp.openModal('projects')">🎮 See Applied In Projects</button>
      </div>
    `;
  }

  renderContactContent() {
    const { personal } = portfolioData;

    return `
      <div class="modal-section-header">
        <span class="modal-badge">📮 Beacon Dock</span>
        <h2>Get In Touch</h2>
        <p class="modal-subtitle">Let's build games, collaborate on mechanics, or talk game design</p>
      </div>

      <div class="contact-split-grid">
        <div class="contact-cards-column">
          <div class="contact-direct-card">
            <div class="contact-icon">📧</div>
            <div class="contact-info">
              <span class="label">Email Address</span>
              <a href="${personal.links.email}" class="val">${personal.email}</a>
            </div>
            <button class="copy-btn" data-copy="${personal.email}" title="Copy email">📋</button>
          </div>

          <div class="contact-direct-card">
            <div class="contact-icon">📱</div>
            <div class="contact-info">
              <span class="label">Phone / WhatsApp</span>
              <a href="${personal.links.phone}" class="val">${personal.phone}</a>
            </div>
            <button class="copy-btn" data-copy="${personal.phone}" title="Copy phone">📋</button>
          </div>

          <div class="contact-direct-card">
            <div class="contact-icon">📍</div>
            <div class="contact-info">
              <span class="label">Location</span>
              <span class="val">${personal.location}</span>
            </div>
          </div>

          <div class="social-links-pills">
            <a href="${personal.links.linkedin}" target="_blank" class="social-pill">💼 LinkedIn</a>
            <a href="${personal.links.github}" target="_blank" class="social-pill">🐙 GitHub</a>
            <a href="${personal.links.codingProfile}" target="_blank" class="social-pill">⚡ Coding Profile</a>
          </div>
        </div>

        <div class="contact-form-column">
          <form id="contact-form" class="contact-form">
            <div class="form-group">
              <label for="c-name">Your Name</label>
              <input type="text" id="c-name" placeholder="E.g. Shigeru Miyamoto" required />
            </div>
            <div class="form-group">
              <label for="c-email">Your Email</label>
              <input type="email" id="c-email" placeholder="name@domain.com" required />
            </div>
            <div class="form-group">
              <label for="c-msg">Message / Inquiry</label>
              <textarea id="c-msg" rows="4" placeholder="Hello Sathya, I saw your 3D planet portfolio and would love to collaborate..." required></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-block">🚀 Send Direct Message</button>
            <div id="form-feedback" class="form-feedback hidden"></div>
          </form>
        </div>
      </div>
    `;
  }

  attachModalHandlers(type) {
    // Project detail inspectors
    const projectCards = this.modalContent.querySelectorAll('.view-project-btn');
    projectCards.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-project-id');
        this.open('project', { projectId: id });
      });
    });

    // Copy to clipboard buttons
    const copyBtns = this.modalContent.querySelectorAll('.copy-btn');
    copyBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-copy');
        navigator.clipboard.writeText(val);
        const origText = btn.innerHTML;
        btn.innerHTML = '✅ Copied!';
        setTimeout(() => { btn.innerHTML = origText; }, 1800);
      });
    });

    // Contact form submit
    const contactForm = this.modalContent.querySelector('#contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const feedback = this.modalContent.querySelector('#form-feedback');
        feedback.innerHTML = `💌 Thank you! Your message has been sent to Sathya Narayanan (${portfolioData.personal.email}).`;
        feedback.classList.remove('hidden');
        feedback.classList.add('success');
        contactForm.reset();
        soundManager.playInteract();
      });
    }
  }
}
