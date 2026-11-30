import { whatsappUrl } from './contactDetails.js';
import { t } from './i18n/translate.js';
import './whatsapp.css';

export default function WhatsAppLink({ floating = false, message }) {
  return (
    <a
      className={floating ? 'whatsapp-link whatsapp-link--floating' : 'whatsapp-link'}
      href={whatsappUrl(t(message))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp (opens in a new tab)"
    >
      <img src="/images/whatsapp.svg" width={20} height={20} alt="" />
      {!floating && 'Chat on WhatsApp'}
    </a>
  );
}
