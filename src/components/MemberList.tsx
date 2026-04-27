import React from 'react';
import { motion } from 'motion/react';
import { StatusIcon } from './StatusIcon';
import { cn } from '../lib/utils';
import { User, Server } from '../lib/mock-data';

interface MemberListProps {
  server: Server;
  users: User[];
}

export const MemberList: React.FC<MemberListProps> = ({ server, users }) => {
  const hoistedRoles = [...server.roles]
    .filter(r => r.hoist && r.id !== 'role_everyone')
    .sort((a, b) => b.position - a.position);

  const memberGroups: Record<string, string[]> = {};
  const assignedMembers = new Set<string>();

  // Group by hoisted roles
  hoistedRoles.forEach(role => {
    const membersWithRole = server.members.filter(memberId => {
      if (assignedMembers.has(memberId)) return false;
      const userRoles = server.memberRoles?.[memberId] || [];
      if (userRoles.includes(role.id)) {
        assignedMembers.add(memberId);
        return true;
      }
      return false;
    });
    if (membersWithRole.length > 0) {
      memberGroups[role.id] = membersWithRole;
    }
  });

  // Group remaining online members
  const onlineMembers = server.members.filter(memberId => {
    if (assignedMembers.has(memberId)) return false;
    const member = users.find(u => u.id === memberId);
    return member && member.status !== 'offline';
  });
  if (onlineMembers.length > 0) {
    memberGroups['online'] = onlineMembers;
    onlineMembers.forEach(id => assignedMembers.add(id));
  }

  // Group remaining offline members
  const offlineMembers = server.members.filter(memberId => !assignedMembers.has(memberId));
  if (offlineMembers.length > 0) {
    memberGroups['offline'] = offlineMembers;
  }

  return (
    <div className="p-6 overflow-y-auto custom-scrollbar h-full">
      <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-8 italic font-serif">
        Membres — {server.members.length}
      </h4>
      <div className="space-y-6">
        {Object.entries(memberGroups).map(([groupId, memberIds]) => {
          const role = server.roles.find(r => r.id === groupId);
          const groupName = role ? role.name : (groupId === 'online' ? 'En ligne' : 'Hors ligne');
          
          return (
            <div key={groupId} className="space-y-2">
              <h5 className="text-[10px] font-black text-white/20 uppercase tracking-[0.15em] px-3 mb-2">
                {groupName} — {memberIds.length}
              </h5>
              {memberIds.map(memberId => {
                const member = users.find(u => u.id === memberId);
                if (!member) return null;
                
                // Find highest role for color
                const userRoles = server.memberRoles?.[memberId] || [];
                const roles = server.roles
                  .filter(r => userRoles.includes(r.id) || r.id === 'role_everyone')
                  .sort((a, b) => b.position - a.position);
                const highestRole = roles[0];
                const nameColor = highestRole?.color && highestRole.color !== '#99AAB5' ? highestRole.color : 'inherit';

                return (
                  <motion.div 
                    key={memberId}
                    whileHover={{ x: 4 }}
                    className="flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-white/5 cursor-pointer group transition-all border border-transparent hover:border-white/5"
                  >
                    <div className="relative flex-shrink-0">
                      <img src={member.avatar} alt="" className="w-8 h-8 rounded-lg bg-white/10 object-cover border border-white/10 shadow-lg" />
                      <div className="absolute -bottom-1 -right-1">
                        <StatusIcon status={member.status || 'offline'} size={12} className="border-[#0a0a1a]" />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p 
                        className="text-sm font-bold truncate tracking-tight"
                        style={{ color: nameColor === 'inherit' ? 'rgba(255,255,255,0.7)' : nameColor }}
                      >
                        {member.name}
                      </p>
                      {member.customStatus?.text ? (
                        <p className="text-[9px] text-white/30 truncate flex items-center gap-1 font-medium tracking-tight mt-0.5">
                          <span>{member.customStatus.emoji}</span>
                          <span className="truncate">{member.customStatus.text}</span>
                        </p>
                      ) : (
                        <p className="text-[9px] text-white/20 truncate font-medium tracking-tight mt-0.5 uppercase">
                          {member.status === 'online' ? 'En ligne' : 
                           member.status === 'busy' ? 'Occupé' : 
                           member.status === 'away' ? 'Absent' : 'Hors ligne'}
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
