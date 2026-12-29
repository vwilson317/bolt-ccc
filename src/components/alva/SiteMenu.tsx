import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { INSTAGRAM_URL, WHATSAPP_URL, handleCTAClick } from '../../lib/alva';
import { EVENT_END, EVENT_PATH, FREE_TICKET_PATH, RAFFLE_END } from '../../lib/reveillon';
import { trackCTAClick, trackEvent } from '../../services/posthogAnalyticsService';

const ITEM = 'block w-full rounded-xl px-4 py-3 text-left font-display text-xl font-bold transition-colors hover:bg-white/10';

/** Hamburger button and the menu it opens. */
const SiteMenu: React.FC = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  // Checked on each opening, so event links drop out once the event and the raffle are over
  const [now, setNow] = useState(() => Date.now());
  const open = () => {
    setNow(Date.now());
    dialog.current?.showModal();
    trackEvent('menu_opened', { page: pathname, category: 'Navigation' });
  };

  // The blog is left out while it still lists a placeholder post
  const links = [
    { to: '/', label: t('menu.home') },
    ...(now < EVENT_END ? [{ to: `${EVENT_PATH}#ingresso`, label: t('menu.tickets') }] : []),
    ...(now < RAFFLE_END ? [{ to: FREE_TICKET_PATH, label: t('menu.raffle') }] : []),
    { to: '/community', label: t('menu.members') },
    { to: '/community/dating', label: t('menu.dating') },
    { to: '/faq', label: t('menu.faq') },
  ];

  const external = [
    { type: 'menu_whatsapp', label: t('footer.whatsapp'), url: WHATSAPP_URL },
    { type: 'menu_instagram', label: t('footer.instagram'), url: INSTAGRAM_URL },
  ];

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={t('menu.open')}
        aria-haspopup="dialog"
        className="-mr-2 rounded-full p-2 transition-colors hover:bg-black/10"
      >
        <Menu className="h-6 w-6" />
      </button>

      <dialog
        ref={dialog}
        aria-label={t('menu.title')}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-0 ml-auto h-dvh max-h-none w-72 max-w-[85vw] overflow-y-auto bg-slate-950 p-0 text-white shadow-2xl backdrop:bg-black/60"
      >
        <div className="flex min-h-full flex-col px-3 pb-8 pt-5">
          <button type="button" onClick={close} aria-label={t('menu.close')} className="mb-2 ml-auto mr-1 rounded-full p-2 hover:bg-white/10">
            <X className="h-6 w-6" />
          </button>
          <nav>
            <ul>
              {links.map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    aria-current={pathname === to ? 'page' : undefined}
                    onClick={() => {
                      trackCTAClick('menu_link', to, pathname);
                      close();
                    }}
                    className={`${ITEM} ${pathname === to ? 'text-pink-400' : ''}`}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-4 border-t border-white/15 pt-4">
              {external.map(({ type, label, url }) => (
                <li key={type}>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      handleCTAClick(type, label, pathname, url);
                    }}
                    className={ITEM}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
};

export default SiteMenu;
