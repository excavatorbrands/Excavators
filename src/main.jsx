import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import WhatsAppLink from './WhatsAppLink.jsx';
import { useLanguage } from './i18n/language.js';
import './styles.css';
import './light-theme.css';
import './site-typography.css';
import './catalog-pages.css';
import './i18n/site-language.css';

function Site() {
  const language = useLanguage();
  return (
    <>
      <App language={language} />
      <WhatsAppLink floating />
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Site />
  </React.StrictMode>,
);
