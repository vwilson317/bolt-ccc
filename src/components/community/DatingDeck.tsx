import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Heart, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import {
  errorCode,
  fetchDating,
  sendSwipe,
  type DatingProfile,
  type UnlockedProfile,
} from '../../services/communityService';
import { openExternalLink } from '../../lib/alva';
import { trackEvent } from '../../services/posthogAnalyticsService';
import MemberDetails, { MemberPhoto } from './MemberDetails';

// Never send who was swiped on or whose Instagram was opened.
const track = (name: string, extra: Record<string, unknown>, immediate = false) =>
  trackEvent(name, { ...extra, category: 'Community Members' }, immediate);

const SWIPE_THRESHOLD = 90;
const EXIT_MS = 220;

const InstagramLink: React.FC<{ handle: string; source: 'reveal' | 'list'; className: string; children: React.ReactNode }> = ({
  handle,
  source,
  className,
  children,
}) => {
  const url = `https://www.instagram.com/${handle}/`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(e) => {
        // Handles Instagram's in-app browser, where new tabs fail silently
        e.preventDefault();
        track('community_instagram_opened', { source }, true);
        openExternalLink(url);
      }}
    >
      {children}
    </a>
  );
};

const SwipeCard: React.FC<{
  profile: DatingProfile;
  myNeighborhood: string | null;
  onSwipe: (direction: 'left' | 'right') => void;
}> = ({
  profile,
  myNeighborhood,
  onSwipe,
}) => {
  const { t } = useTranslation();
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const startX = useRef(0);

  const leave = (direction: 'left' | 'right') => {
    if (leaving) return;
    setLeaving(true);
    setDragging(false);
    setDx(direction === 'right' ? 600 : -600);
    window.setTimeout(() => onSwipe(direction), EXIT_MS);
  };

  const endDrag = (commit: boolean) => {
    if (!dragging) return;
    if (commit && Math.abs(dx) > SWIPE_THRESHOLD) return leave(dx > 0 ? 'right' : 'left');
    setDragging(false);
    setDx(0);
  };

  const stampOpacity = Math.min(1, Math.abs(dx) / SWIPE_THRESHOLD);

  return (
    <div className="relative">
      <div
        data-testid="swipe-card"
        onPointerDown={(e) => {
          if (leaving || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          startX.current = e.clientX;
          setDragging(true);
        }}
        onPointerMove={(e) => dragging && setDx(e.clientX - startX.current)}
        onPointerUp={() => endDrag(true)}
        onPointerCancel={() => endDrag(false)}
        style={{
          transform: `translateX(${dx}px) rotate(${dx / 25}deg)`,
          transition: dragging ? 'none' : `transform ${EXIT_MS}ms ease-out`,
          touchAction: 'pan-y',
        }}
        className="relative cursor-grab select-none overflow-hidden rounded-3xl bg-white shadow-xl active:cursor-grabbing"
      >
        <MemberPhoto member={profile} className="h-[38vh] min-h-52 w-full" />
        {dx !== 0 && (
          <div
            aria-hidden="true"
            style={{ opacity: stampOpacity }}
            className={`absolute top-5 rounded-full p-4 text-white ${dx > 0 ? 'left-5 bg-beach-600' : 'right-5 bg-gray-700'}`}
          >
            {dx > 0 ? <Heart className="h-8 w-8 fill-current" /> : <X className="h-8 w-8" />}
          </div>
        )}
        <MemberDetails member={profile} orientation={profile.sexual_orientation} distanceFrom={myNeighborhood} />
      </div>
      {/* Sits over the photo so it's visible without scrolling and clear of the feedback button */}
      <div className="absolute inset-x-0 top-0 flex h-[38vh] min-h-52 items-end justify-center gap-6 pb-4 pointer-events-none">
        <button
          type="button"
          onClick={() => leave('left')}
          aria-label={t('community.dating.pass')}
          className="pointer-events-auto rounded-full border border-gray-200 bg-white p-4 text-gray-600 shadow-md transition-transform active:scale-90"
        >
          <X className="h-7 w-7" />
        </button>
        <button
          type="button"
          onClick={() => leave('right')}
          aria-label={t('community.dating.like')}
          className="pointer-events-auto rounded-full bg-beach-600 p-4 text-white shadow-md transition-transform active:scale-90"
        >
          <Heart className="h-7 w-7 fill-current" />
        </button>
      </div>
    </div>
  );
};

const DatingDeck: React.FC<{ myNeighborhood: string | null }> = ({ myNeighborhood }) => {
  const { t } = useTranslation();
  const [deck, setDeck] = useState<DatingProfile[] | null>(null);
  const [unlocked, setUnlocked] = useState<UnlockedProfile[]>([]);
  const [revealed, setRevealed] = useState<UnlockedProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetchDating()
      .then((data) => {
        if (!active) return;
        setDeck(data.deck);
        setUnlocked(data.unlocked);
        track('community_deck_loaded', { cards: data.deck.length, unlocked: data.unlocked.length });
      })
      .catch((err) => active && setError(errorCode(err)));
    return () => {
      active = false;
    };
  }, []);

  const handleSwipe = async (profile: DatingProfile, direction: 'left' | 'right') => {
    setSaving(true);
    try {
      const { instagram, waiting } = await sendSwipe(profile.id, direction);
      track('community_swiped', { direction, result: instagram ? 'unlocked' : waiting ? 'waiting' : 'passed' });
      setDeck((current) => current && current.filter((p) => p.id !== profile.id));
      if (instagram) {
        const match = { ...profile, instagram };
        setUnlocked((current) => [match, ...current]);
        setRevealed(match);
      } else if (waiting) {
        toast.success(t('community.dating.waiting', { name: profile.name }));
      }
    } catch (err) {
      const code = errorCode(err);
      track('community_swipe_failed', { reason: code });
      toast.error(t(`community.errors.${code}`));
      // Someone who left the community shouldn't block the deck; anything else can be retried.
      if (code === 'gone') setDeck((current) => current && current.filter((p) => p.id !== profile.id));
    } finally {
      setSaving(false);
    }
  };

  if (error) return <p role="alert" className="py-12 text-center text-gray-600">{t(`community.errors.${error}`)}</p>;
  if (!deck) return <Loader2 className="mx-auto my-20 h-8 w-8 animate-spin text-beach-500" />;

  return (
    <div className="ph-no-capture sentry-block mx-auto max-w-sm">
      {revealed ? (
        <div className="space-y-5 rounded-3xl bg-white p-8 text-center shadow-xl">
          <MemberPhoto member={revealed} className="mx-auto h-32 w-32 rounded-full" />
          <div role="status">
            <p className="text-gray-600">{t('community.dating.unlocked', { name: revealed.name })}</p>
            <p className="break-all font-display text-2xl font-bold text-gray-900">@{revealed.instagram}</p>
          </div>
          <InstagramLink
            handle={revealed.instagram}
            source="reveal"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-beach-600 px-5 py-4 font-semibold text-white hover:bg-beach-700"
          >
            <ExternalLink className="h-5 w-5" />
            {t('community.dating.open')}
          </InstagramLink>
          <button type="button" onClick={() => setRevealed(null)} className="w-full py-2 font-semibold text-gray-700">
            {t('community.dating.keepSwiping')}
          </button>
        </div>
      ) : saving ? (
        <Loader2 className="mx-auto my-20 h-8 w-8 animate-spin text-beach-500" />
      ) : deck.length ? (
        <SwipeCard
          key={deck[0].id}
          profile={deck[0]}
          myNeighborhood={myNeighborhood}
          onSwipe={(direction) => handleSwipe(deck[0], direction)}
        />
      ) : (
        <p className="py-12 text-center text-gray-600">{t('community.dating.empty')}</p>
      )}

      {unlocked.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-3 font-display text-lg font-bold text-gray-900">{t('community.dating.yourLikes')}</h2>
          <ul className="space-y-2">
            {unlocked.map((p) => (
              <li key={p.id}>
                <InstagramLink handle={p.instagram} source="list" className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
                  <MemberPhoto member={p} className="h-12 w-12 shrink-0 rounded-full !text-xl" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-gray-900">{p.name}</span>
                    <span className="block truncate text-sm text-beach-700">@{p.instagram}</span>
                  </span>
                </InstagramLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default DatingDeck;
