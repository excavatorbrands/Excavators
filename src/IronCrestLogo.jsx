import './iron-crest-logo.css';

export function IronCrestLogo({ compact = false }) {
  return (
    <a className={`logo-lockup ${compact ? 'logo-compact' : ''}`} href="/" aria-label="Iron Crest home">
      <img className="iron-crest-mark" src="/images/iron-crest-mark.webp" width="380" height="184" alt="" />
      <span className="logo-type">
        <strong>IRON <b>CREST</b></strong>
        <small>EXCAVATOR SOLUTIONS</small>
      </span>
    </a>
  );
}
