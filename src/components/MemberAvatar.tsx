import React, { useState } from 'react';
import sivaAvatar from '../assets/images/avatar_siva_architect_1795413543447.jpg';
import arjunAvatar from '../assets/images/avatar_arjun_frontend_1795413554895.jpg';
import priyaAvatar from '../assets/images/avatar_priya_ai_1795413548023.jpg';
import elenaAvatar from '../assets/images/avatar_elena_devops_1795413541816.jpg';
import marcusAvatar from '../assets/images/avatar_marcus_qa_1795413543121.jpg';

const AVATAR_MAP: Record<string, string> = {
  'user-siva': sivaAvatar,
  'user-arjun': arjunAvatar,
  'user-priya': priyaAvatar,
  'user-elena': elenaAvatar,
  'user-marcus': marcusAvatar,
};

interface MemberAvatarProps {
  memberId?: string;
  name?: string;
  avatarUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const MemberAvatar: React.FC<MemberAvatarProps> = ({
  memberId,
  name = 'Engineer',
  avatarUrl,
  size = 'sm',
}) => {
  const [imgError, setImgError] = useState(false);

  const resolvedSrc = (memberId && AVATAR_MAP[memberId]) || avatarUrl || '';
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sizeClass =
    size === 'xs'
      ? 'w-5 h-5 text-[9px]'
      : size === 'sm'
      ? 'w-7 h-7 text-[11px]'
      : size === 'md'
      ? 'w-10 h-10 text-xs'
      : 'w-12 h-12 text-sm';

  if (!resolvedSrc || imgError) {
    return (
      <div
        aria-label={name}
        className={`${sizeClass} rounded-full bg-[#111111] border border-black/10 flex items-center justify-center font-mono font-medium text-[#F5F3EE] shrink-0 select-none`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${sizeClass} rounded-full object-cover border border-black/10 shrink-0 bg-[#ECE8DF]`}
    />
  );
};
