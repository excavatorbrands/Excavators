import {
  ArrowRight, Clock3, Cog, ShieldCheck, Wrench,
} from 'lucide-react';
import { Header } from './Header.jsx';
import { Footer } from './Footer.jsx';
import WhatsAppLink from './WhatsAppLink.jsx';
import './pages.css';

const launchBenefits = [
  { Icon: Cog, title: 'Genuine', detail: 'Spare Parts' },
  { Icon: Wrench, title: 'Expert', detail: 'Service & Repair' },
  { Icon: Clock3, title: 'Reliable', detail: 'Support' },
  { Icon: ShieldCheck, title: 'Keep Your', detail: 'Machine Running' },
];

export default function PartsServicePage() {
  return (
    <div className="inner-page parts-page parts-coming-soon-page">
      <Header active="parts & service" />
      <main className="parts-coming-soon">
        <div className="parts-coming-soon-bg" aria-hidden="true" />
        <div className="parts-coming-soon-content">
          <div className="parts-coming-soon-heading">
            <div className="parts-coming-soon-mark"><Cog aria-hidden="true" /><Wrench aria-hidden="true" /></div>
            <h1 className="parts-coming-soon-title"><span />Parts &amp; Service<span /></h1>
          </div>

          <div className="parts-coming-soon-sign" aria-label="Coming soon">
            <span>COMING SOON</span>
          </div>

          <p className="parts-coming-soon-subtitle">A dedicated Parts &amp; Service hub for your excavators.</p>

          <div className="parts-coming-soon-benefits">
            {launchBenefits.map(({ Icon, title, detail }) => (
              <div className="parts-coming-soon-benefit" key={title}>
                <div className="parts-coming-soon-benefit-icon"><Icon aria-hidden="true" /></div>
                <strong>{title}<br />{detail}</strong>
              </div>
            ))}
          </div>

          <a className="parts-coming-soon-notify" href="/contact?type=parts">
            <Wrench aria-hidden="true" />
            <strong>Enquire about parts</strong>
            <ArrowRight aria-hidden="true" />
          </a>
          <WhatsAppLink message="Hi Iron Crest, I'd like help with excavator parts or service." />
          <p className="parts-coming-soon-note">Include the machine model and part number if available.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
