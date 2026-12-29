import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import DatingDeck from '../components/community/DatingDeck';
import IntroForm from '../components/community/IntroForm';
import MemberDetails, { MemberPhoto } from '../components/community/MemberDetails';
import { getRioTime } from '../data/communityOptions';
import { deleteIntro, errorCode, fetchDirectory, type CommunityMember, type Me } from '../services/communityService';
import { trackEvent } from '../services/posthogAnalyticsService';

const RIO_ORDER = { lives: 0, here: 0, upcoming: 1, past: 2 };
const buttonClass =
  'inline-block rounded-xl bg-beach-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-beach-700';

const Notice: React.FC<{ children: React.ReactNode; action?: React.ReactNode }> = ({ children, action }) => (
  <div className="mx-auto max-w-md space-y-5 rounded-3xl bg-white p-8 text-center shadow-sm">
    <p className="text-gray-700">{children}</p>
    {action}
  </div>
);

const CommunityMembers: React.FC = () => {
  const { t } = useTranslation();
  const { view } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<{ members: CommunityMember[]; me: Me | null } | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setData(await fetchDirectory());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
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
    trackEvent('community_intro_submitted', { category: 'Community Members' });
    toast.success(t('community.submitted'));
    navigate('/community');
    window.scrollTo(0, 0);
    await load();
  };

  const handleDelete = async () => {
    if (!window.confirm(t('community.deleteConfirm'))) return;
    try {
      await deleteIntro();
      toast.success(t('community.deleted'));
      navigate('/community');
      await load();
    } catch (error) {
      toast.error(t(`community.errors.${errorCode(error)}`));
    }
  };

  const joinButton = <Link to="/community/join" className={buttonClass}>{t('community.join')}</Link>;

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
    if (failed) {
      return (
        <Notice action={<button type="button" onClick={load} className={buttonClass}>{t('community.retry')}</button>}>
          {t('community.errors.server')}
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
        active ? 'bg-white text-beach-700 shadow-sm' : 'text-gray-600'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen bg-beach-50 px-4 pb-28 pt-24">
      <SEOHead
        title={`${t('community.title')} – Carioca Coastal Club`}
        description={t('community.subtitle')}
        image="https://cariocacoastalclub.com/group-v-1-logo.jpg"
        url="https://cariocacoastalclub.com/community"
      />
      <div className="mx-auto max-w-5xl">
        {view !== 'join' && (
          <header className="mb-8 text-center">
            <h1 className="font-display text-3xl font-bold text-gray-900 md:text-4xl">{t('community.title')}</h1>
            <p className="mx-auto mt-2 max-w-xl text-gray-600">{t('community.subtitle')}</p>
            {data && !me && view !== 'dating' && members.length > 0 && <div className="mt-5">{joinButton}</div>}
            {me?.status === 'pending' && view !== 'dating' && (
              <p className="mx-auto mt-5 max-w-md rounded-xl bg-sunset-100 px-4 py-3 text-sm text-sunset-900">
                {t('community.errors.pending')}
              </p>
            )}
            <nav className="mx-auto mt-6 flex max-w-xs rounded-full bg-beach-100 p-1">
              {tab('/community', t('community.tabs.members'), !view)}
              {tab('/community/dating', t('community.tabs.dating'), view === 'dating')}
            </nav>
          </header>
        )}

        {renderContent()}

        {me && view !== 'join' && (
          <p className="mt-12 text-center text-sm text-gray-500">
            {t('community.signedInAs', { name: me.name })}{' '}
            <button type="button" onClick={handleDelete} className="underline">{t('community.delete')}</button>
          </p>
        )}
      </div>
    </div>
  );
};

export default CommunityMembers;
