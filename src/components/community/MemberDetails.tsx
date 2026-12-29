import React from 'react';
import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  MEETUP_NEIGHBORHOOD,
  SPOKEN_LANGUAGES,
  findNeighborhood,
  getRioTime,
  neighborhoodDistance,
} from '../../data/communityOptions';
import type { CommunityMember } from '../../services/communityService';

export const MemberPhoto: React.FC<{ member: CommunityMember; className?: string }> = ({ member, className = '' }) =>
  member.photo_url ? (
    <img src={member.photo_url} alt={member.name} draggable={false} loading="lazy" className={`object-cover ${className}`} />
  ) : (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center bg-gradient-to-br from-beach-400 to-sunset-400 font-display text-6xl font-bold text-white ${className}`}
    >
      {[...member.name][0]?.toUpperCase()}
    </div>
  );

const RIO_STYLES = {
  lives: 'bg-emerald-100 text-emerald-800',
  here: 'bg-emerald-100 text-emerald-800',
  upcoming: 'bg-ocean-100 text-ocean-800',
  past: 'bg-gray-100 text-gray-600',
};

const RioBadge: React.FC<{ member: CommunityMember }> = ({ member }) => {
  const { t, i18n } = useTranslation();
  const rio = getRioTime(member);
  if (rio.kind === 'unknown') return null;
  const formatDate = (date: string | null) =>
    date
      ? new Date(`${date}T00:00:00Z`).toLocaleDateString(i18n.language, { month: 'short', day: 'numeric', timeZone: 'UTC' })
      : '';

  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${RIO_STYLES[rio.kind]}`}>
        <MapPin className="h-3 w-3" />
        {rio.kind === 'here' && rio.days === 0
          ? t('community.rio.lastDay')
          : t(`community.rio.${rio.kind}`, 'days' in rio ? { count: rio.days } : {})}
      </span>
      {rio.kind !== 'lives' && (
        <span className="text-gray-500">
          {formatDate(member.visit_start)} – {formatDate(member.visit_end)}
        </span>
      )}
    </p>
  );
};

/** Neighborhood plus distance: from the viewer when `from` is given, otherwise from the meetups. */
const Neighborhood: React.FC<{ member: CommunityMember; from?: string | null }> = ({ member, from }) => {
  const { t } = useTranslation();
  const place = findNeighborhood(member.neighborhood);
  if (!place || getRioTime(member).kind === 'past') return null;

  const origin = findNeighborhood(from ?? null) ? from! : MEETUP_NEIGHBORHOOD;
  const km = neighborhoodDistance(origin, place.id);
  const isYou = origin === from;
  let distance = '';
  if (origin === place.id) distance = t(isYou ? 'community.distance.sameAsYou' : 'community.distance.atMeetups');
  else if (km !== null) {
    distance = t(isYou ? 'community.distance.fromYou' : 'community.distance.fromMeetups', {
      km: Math.max(1, Math.round(km)),
      place: findNeighborhood(MEETUP_NEIGHBORHOOD)?.name,
    });
  }
  return (
    <p className="text-sm text-gray-600">
      <span className="font-semibold text-gray-800">{place.name}</span> · {distance}
    </p>
  );
};

const MemberDetails: React.FC<{ member: CommunityMember; orientation?: string; distanceFrom?: string | null }> = ({
  member,
  orientation,
  distanceFrom,
}) => {
  const { t } = useTranslation();
  const facts = [
    member.relationship_status !== 'private' && t(`community.relationship.${member.relationship_status}`),
    orientation && orientation !== 'private' && t(`community.orientation.${orientation}`),
  ].filter(Boolean);

  return (
    <div className="space-y-2.5 p-4">
      <h3 className="break-words font-display text-xl font-bold text-gray-900">
        {[member.name, member.age].filter(Boolean).join(', ')}
      </h3>
      <RioBadge member={member} />
      <Neighborhood member={member} from={distanceFrom} />
      {facts.length > 0 && <p className="text-sm text-gray-600">{facts.join(' · ')}</p>}
      {member.languages.length > 0 && <ul className="flex flex-wrap gap-1.5">
        {SPOKEN_LANGUAGES.filter((l) => member.languages.includes(l.code)).map((l) => (
          <li key={l.code} title={l.name} aria-label={l.name} className="text-xl leading-none">
            {l.flag}
          </li>
        ))}
      </ul>}
      {member.fun_fact && (
        <p className="break-words text-sm leading-relaxed text-gray-700">{member.fun_fact}</p>
      )}
    </div>
  );
};

export default MemberDetails;
