import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';

export const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-slate-800 bg-[#070B1A] text-slate-300 transition-colors duration-200">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="pt-14 pb-10 flex flex-col md:flex-row items-start justify-between gap-12">
          <div className="max-w-[420px] space-y-4">
            <Link
              to="/"
              className="inline-flex items-center hover:opacity-95 rounded-xl"
              aria-label="SignBridge AI Homepage"
            >
              <BrandLogo variant="horizontal" theme="dark" size="sm" />
            </Link>

            <p className="text-[15px] text-slate-300 leading-relaxed">
              {t.footer.tagline}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-12 sm:gap-16 text-[15px]">
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                {t.footer.product}
              </h4>
              <ul className="space-y-2.5">
                <li><a href="/#mission" className="text-slate-300 hover:text-[#5EEAD4] transition-colors">{t.nav.ourGoal}</a></li>
                <li><a href="/#how" className="text-slate-300 hover:text-[#5EEAD4] transition-colors">{t.nav.howItWorks}</a></li>
                <li><a href="/#features" className="text-slate-300 hover:text-[#5EEAD4] transition-colors">{t.nav.features}</a></li>
                <li><a href="/#demo" className="text-slate-300 hover:text-[#5EEAD4] transition-colors">{t.nav.demo}</a></li>
                <li><a href="/#faq" className="text-slate-300 hover:text-[#5EEAD4] transition-colors">{t.nav.faq}</a></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                {t.footer.company}
              </h4>
              <ul className="space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <span className="text-slate-300">{t.footer.accessibility}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[#8FB0FF]">
                    {t.footer.comingSoon}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-slate-300">{t.footer.privacy}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[#8FB0FF]">
                    {t.footer.comingSoon}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-slate-300">{t.footer.contact}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[#8FB0FF]">
                    {t.footer.comingSoon}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="py-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-[14px] text-slate-400 gap-3">
          <p>{t.footer.copyright}</p>
          <p className="text-center sm:text-right">{t.footer.community}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
