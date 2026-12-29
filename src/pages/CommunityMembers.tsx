import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import LanguageSelect from '../components/LanguageSelect';
import SEOHead from '../components/SEOHead';
import SiteHeader from '../components/alva/SiteHeader';
import DatingDeck from '../components/community/DatingDeck';
import IntroForm from '../components/community/IntroForm';
import MemberDetails, { MemberPhoto } from '../components/community/MemberDetails';
import { getRioTime } from '../data/communityOptions';
import { LOCALES, type SupportedLanguage } from '../i18n/landing';
import '../i18n/community';
import { deleteIntro, errorCode, fetchDirectory, type CommunityMember, type Me } from '../services/communityService';
import { trackCTAClick, trackEvent } from '../services/posthogAnalyticsService';

const RIO_ORDER = { lives: 0, here: 0, upcoming: 1, unknown: 2, past: 3 };
const buttonClass =
  'inline-block rounded-2xl bg-pink-600 px-6 py-3.5 font-bold text-white transition-colors hover:bg-pink-700';

const Notice: React.FC<{ children: React.ReactNode; action?: React.ReactNode }> = ({ children, action }) => (
  <div className="mx-auto max-w-md space-y-5 rounded-3xl bg-white p-8 text-center shadow-sm">
    <p className="text-gray-700">{children}</p>
    {action}
  </div>
);

const CommunityMembers: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage ?? 'en') as SupportedLanguage;
  const { view } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<{ members: CommunityMember[]; me: Me | null } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      fetchDirectory()
        .then((directory) => {
          setData(directory);
          setError(null);
        })
        .catch((err) => setError(errorCode(err))),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    trackEvent('community_members_viewed', { view: view ?? 'members', category: 'Community Members' });
  }, [view]);

  // Whoever is in Rio now comes first, then upcoming visitors, then past ones.
  const members = useMemo(
    () => [...(data?.members ?? [])].sort((a, b) => RIO_ORDER[getRioTime(a).kind] - RIO_ORDER[getRioTime(b).kind]),
    [data]
  );

  if (view && view !== 'dating' && view !== 'join') return <Navigate to="/community" replace />;

  const me = data?.me;

  const handleSubmitted = async () => {
    toast.success(t('community.submitted'));
    navigate('/community');
    await load();
  };

  const handleDelete = async () => {
    if (!window.confirm(t('community.deleteConfirm'))) return;
    try {
      await deleteIntro();
      trackEvent('community_intro_deleted', { category: 'Community Members' });
      toast.success(t('community.deleted'));
      navigate('/community');
      await load();
    } catch (error) {
      toast.error(t(`community.errors.${errorCode(error)}`));
    }
  };

  const joinButton = <Link
      to="/community/join"
      onClick={() => trackCTAClick('community_join', 'Introduce yourself', window.location.pathname)}
      className={buttonClass}
    >{t('community.join')}</Link>;

  const renderDating = () => {
    if (!me) return <Notice action={joinButton}>{t('community.errors.no_intro')}</Notice>;
    if (me.status === 'pending') return <Notice>{t('community.errors.pending')}</Notice>;
    if (!me.dating_opt_in) return <Notice action={joinButton}>{t('community.errors.not_dating')}</Notice>;
    return <DatingDeck myNeighborhood={me.neighborhood} />;
  };

  const renderDirectory = () =>
    members.length ? (
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => (
          <li key={member.id} className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <MemberPhoto member={member} className="h-56 w-full" />
            <MemberDetails member={member} />
          </li>
        ))}
      </ul>
    ) : (
      <Notice action={!me && joinButton}>{t('community.empty')}</Notice>
    );

  const renderContent = () => {
    if (view === 'join') return <IntroForm onSubmitted={handleSubmitted} />;
    if (error) {
      return (
        <Notice action={<button type="button" onClick={load} className={buttonClass}>{t('community.retry')}</button>}>
          {t(`community.errors.${error}`)}
        </Notice>
      );
    }
    if (!data) return <Loader2 className="mx-auto my-20 h-8 w-8 animate-spin text-beach-500" />;
    return view === 'dating' ? renderDating() : renderDirectory();
  };

  const tab = (to: string, label: string, active: boolean) => (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={`flex-1 rounded-full px-5 py-2.5 text-center text-sm font-semibold transition-colors ${
        active ? 'bg-white text-slate-950' : 'text-white/80'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <SEOHead
        title={`${t('community.title')} | Carioca Coastal Club`}
        description={t('community.subtitle')}
        url="https://cariocacoastalclub.com/community/"
        locale={LOCALES[lang]}
      />

      <div className="bg-slate-950 text-white">
        <div className="relative mx-auto max-w-5xl">
          <SiteHeader variant="minimal" />
          <LanguageSelect />
        </div>
        <div className="mx-auto max-w-5xl px-4 pb-6">
          {view === 'join' ? (
            <div className="mx-auto max-w-lg">
              <h1 className="mb-2 font-display text-4xl font-black">{t('community.form.title')}</h1>
              <p className="text-lg text-white/80">{t('community.form.subtitle')}</p>
            </div>
          ) : (
            <>
              {/* Dating keeps the header short so the swipe card fits on a phone screen */}
              <h1 className={view === 'dating' ? 'sr-only' : 'mb-2 font-display text-4xl font-black'}>{t('community.title')}</h1>
              {view !== 'dating' && <p className="max-w-xl text-lg text-white/80">{t('community.subtitle')}</p>}
              {data && !me && !view && members.length > 0 && <div className="mt-5">{joinButton}</div>}
              <nav className={`flex max-w-xs rounded-full bg-white/10 p-1 ${view === 'dating' ? 'mx-auto' : 'mt-6'}`}>
                {tab('/community', t('community.tabs.members'), !view)}
                {tab('/community/dating', t('community.tabs.dating'), view === 'dating')}
              </nav>
            </>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 pb-28 pt-8">
        {me?.status === 'pending' && !view && (
          <p className="mb-6 rounded-2xl bg-yellow-100 px-4 py-3 text-sm text-yellow-900">{t('community.errors.pending')}</p>
        )}

        {renderContent()}

        {me && view !== 'join' && (
          <p className="ph-no-capture mt-12 text-center text-sm text-gray-600">
            {t('community.signedInAs', { name: me.name })}{' '}
            <button type="button" onClick={handleDelete} className="underline">{t('community.delete')}</button>
          </p>
        )}
      </main>
      <Toaster position="top-center" toastOptions={{ duration: 5000 }} />
    </div>
  );
};

export default CommunityMembers;
