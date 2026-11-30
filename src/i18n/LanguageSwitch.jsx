import { switchLanguage, useLanguage } from './language.js';

export default function LanguageSwitch({ overHero = false }) {
  const urduMode = useLanguage() === 'ur';
  return (
    <div className={overHero ? 'site-language-dock site-language-dock--hero' : 'site-language-dock'}>
      <button
        className="site-language-switch"
        type="button"
        lang={urduMode ? 'en' : 'ur'}
        dir={urduMode ? 'ltr' : 'rtl'}
        onClick={switchLanguage}
      >
        <span className="site-language-switch__icon" aria-hidden="true">{urduMode ? 'EN' : 'ع'}</span>
        <span className="site-language-switch__label">{urduMode ? 'Switch to English' : 'اردو ترجمے کے لیے یہاں دبائیں'}</span>
      </button>
    </div>
  );
}
