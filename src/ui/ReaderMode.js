/**
 * Reader Mode Module
 * Full 2D accessible drawer containing complete portfolio content
 * for low-power devices, screen readers, or direct reading.
 */

import { portfolioData } from '../data/portfolioData.js';

export class ReaderMode {
  constructor(onJumpToZone) {
    this.onJumpToZone = onJumpToZone;
    this.container = document.getElementById('reader-overlay');
    this.content = document.getElementById('reader-content');
    this.closeBtn = document.getElementById('reader-close-btn');

    this.isOpen = false;
    this.init();
  }

  init() {
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.toggle(false));
    }
    if (this.container) {
      this.container.addEventListener('click', (e) => {
        if (e.target === this.container) this.toggle(false);
      });
    }

    this.render();
  }

  toggle(forceState) {
    this.isOpen = forceState !== undefined ? forceState : !this.isOpen;
    if (!this.container) return;

    if (this.isOpen) {
      this.container.classList.remove('hidden');
      this.container.classList.add('visible');
      document.body.classList.add('reader-active');
    } else {
      this.container.classList.remove('visible');
      document.body.classList.remove('reader-active');
      setTimeout(() => {
        if (!this.isOpen) this.container.classList.add('hidden');
      }, 250);
    }
  }

  render() {
    if (!this.content) return;
    const { personal, projects, skillCategories, certifications } = portfolioData;

    this.content.innerHTML = `
      <div class="reader-header">
        <span class="badge">📖 2D Reader View</span>
        <h1>${personal.name}</h1>
        <p class="reader-title">${personal.title} — ${personal.subtitle}</p>
        <p class="reader-location">📍 ${personal.location} • 📧 ${personal.email} • 📱 ${personal.phone}</p>
      </div>

      <!-- Section: About -->
      <section class="reader-section">
        <div class="section-title-row">
          <h2>🏠 About & Background</h2>
          <button class="btn btn-outline btn-xs jump-zone-btn" data-zone="about">Fly to 3D Cabin ✈️</button>
        </div>
        <div class="reader-card">
          ${personal.bio.map(p => `<p class="reader-p">${p}</p>`).join('')}
          <div class="reader-edu-box">
            <h3>🎓 ${personal.education.degree}</h3>
            <p><strong>${personal.education.institution}</strong> (${personal.education.period})</p>
          </div>
        </div>
      </section>

      <!-- Section: Projects -->
      <section class="reader-section">
        <div class="section-title-row">
          <h2>🎮 Featured Game Projects</h2>
          <button class="btn btn-outline btn-xs jump-zone-btn" data-zone="projects">Fly to 3D Arcade ✈️</button>
        </div>
        <div class="reader-projects-list">
          ${projects.map(p => `
            <div class="reader-project-item">
              <div class="item-header">
                <h3>${p.title}</h3>
                <span class="badge">${p.badge}</span>
              </div>
              <p class="project-p">${p.fullDesc}</p>
              <div class="project-tags">
                ${p.technologies.map(t => `<span class="tech-tag">${t}</span>`).join('')}
              </div>
              <div class="project-features">
                <strong>Key Features:</strong>
                <ul>
                  ${p.highlights.map(h => `<li>${h}</li>`).join('')}
                </ul>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Section: Skills -->
      <section class="reader-section">
        <div class="section-title-row">
          <h2>🌿 Skills & Tools</h2>
          <button class="btn btn-outline btn-xs jump-zone-btn" data-zone="skills">Fly to 3D Garden ✈️</button>
        </div>
        <div class="reader-skills-grid">
          ${skillCategories.map(cat => `
            <div class="reader-skill-box">
              <h3>${cat.icon} ${cat.name}</h3>
              <ul>
                ${cat.skills.map(s => `
                  <li><strong>${s.name}</strong> (${s.level}) — ${s.desc}</li>
                `).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Section: Certifications -->
      <section class="reader-section">
        <h2>🏆 Certifications</h2>
        <div class="reader-cert-list">
          ${certifications.map(c => `
            <div class="cert-card">
              <h4>${c.title}</h4>
              <p>${c.issuer} (${c.year}) — <em>${c.highlight}</em></p>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Section: Contact -->
      <section class="reader-section">
        <div class="section-title-row">
          <h2>📮 Contact & Socials</h2>
          <button class="btn btn-outline btn-xs jump-zone-btn" data-zone="contact">Fly to 3D Dock ✈️</button>
        </div>
        <div class="reader-contact-links">
          <p>Feel free to reach out directly:</p>
          <div class="contact-buttons-row">
            <a href="${personal.links.email}" class="btn btn-primary">✉️ Email Sathya</a>
            <a href="${personal.links.phone}" class="btn btn-secondary">📞 Call / WhatsApp</a>
            <a href="${personal.links.linkedin}" target="_blank" class="btn btn-outline">LinkedIn</a>
            <a href="${personal.links.github}" target="_blank" class="btn btn-outline">GitHub</a>
          </div>
        </div>
      </section>
    `;

    // Attach jump to zone buttons
    const jumpBtns = this.content.querySelectorAll('.jump-zone-btn');
    jumpBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const zoneId = btn.getAttribute('data-zone');
        this.toggle(false);
        if (this.onJumpToZone) this.onJumpToZone(zoneId);
      });
    });
  }
}
