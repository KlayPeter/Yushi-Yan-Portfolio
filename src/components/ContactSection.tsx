import { CONTACT_INFO, SOCIAL_LINKS } from '../data/contact';

export function ContactSection() {
  return (
    <section className="contact-section" data-section="contact">
      <div className="contact-bg" />
      <div className="contact-content">
        <div className="section-header">
          <span className="section-number">06</span>
          <h2 className="section-title">CONTACT</h2>
        </div>

        <div className="contact-main">
          <h3 className="contact-headline">
            Let’s build
            <br />
            <em>digital experiences</em>
            <br />
            together
          </h3>
        </div>

        <div className="contact-info">
          {CONTACT_INFO.map((item) => (
            <div key={item.label} className="contact-item" data-delay={item.delay}>
              <span className="contact-label">{item.label}</span>
              <span className="contact-value">{item.value}</span>
            </div>
          ))}
        </div>

        <div className="contact-social">
          {SOCIAL_LINKS.map((link) => (
            <a key={link.label} href={link.href} className="social-link">
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
