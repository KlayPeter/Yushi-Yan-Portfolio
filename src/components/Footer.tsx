import { FOOTER_META } from '../data/contact';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-left">
          <span className="footer-name">{FOOTER_META.name}</span>
          <span className="footer-year">{FOOTER_META.year}</span>
        </div>
        <div className="footer-center">
          <p>{FOOTER_META.tagline}</p>
        </div>
        <div className="footer-right">
          <span className="footer-status">{FOOTER_META.status}</span>
        </div>
      </div>
    </footer>
  );
}
