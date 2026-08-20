import React from 'react';
import { useApp } from '../context/AppContext';
import { Avatar } from './shared';
import {
  LayoutDashboard, Heart, FileText, GitMerge,
  BarChart2, CreditCard, UserCircle, LogOut,
  GraduationCap, SendHorizonal, Landmark, ShieldCheck
} from 'lucide-react';

// ── Per-role navigation definition ──────────────────────
const NAV_CONFIG = {
  admin: [
    {
      group: 'Overview',
      items: [
        { id: 'dashboard',    label: 'Dashboard',       icon: LayoutDashboard },
      ],
    },
    {
      group: 'People',
      items: [
        { id: 'students',     label: 'Students',        icon: GraduationCap,  badge: 8 },
        { id: 'donors',       label: 'Donors',          icon: Heart,          badge: 5 },
      ],
    },
    {
      group: 'Operations',
      items: [
        { id: 'applications', label: 'Applications',    icon: FileText,       badge: 37 },
        { id: 'matching',     label: 'Matching Engine', icon: GitMerge },
      ],
    },
    {
      group: 'Finance',
      items: [
        { id: 'payments',     label: 'Payments',        icon: CreditCard },
        { id: 'analytics',    label: 'Analytics',       icon: BarChart2 },
      ],
    },
  ],
  student: [
    {
      group: 'My Portal',
      items: [
        { id: 'dashboard',    label: 'Dashboard',       icon: LayoutDashboard },
        { id: 'apply',        label: 'Apply for Aid',   icon: SendHorizonal },
        { id: 'myapps',       label: 'My Applications', icon: FileText,       badge: 2 },
      ],
    },
    {
      group: 'Finance',
      items: [
        { id: 'payments',     label: 'Disbursements',   icon: Landmark },
      ],
    },
  ],
  donor: [
    {
      group: 'Giving',
      items: [
        { id: 'dashboard',    label: 'Dashboard',       icon: LayoutDashboard },
        { id: 'matching',     label: 'Student Matches', icon: GitMerge,       badge: 5 },
      ],
    },
    {
      group: 'History',
      items: [
        { id: 'payments',     label: 'Giving History',  icon: CreditCard },
        { id: 'impact',       label: 'My Impact',       icon: BarChart2 },
      ],
    },
  ],
};

const ROLE_META = {
  admin:   { label: 'Administrator', icon: ShieldCheck },
  student: { label: 'Student',       icon: GraduationCap },
  donor:   { label: 'Donor',         icon: Heart },
};

export default function Sidebar() {
  const { currentUser, activePage, navigate, logout, setAuthView } = useApp();
  if (!currentUser) return null;

  const { role } = currentUser;
  const groups   = NAV_CONFIG[role] || [];
  const meta     = ROLE_META[role];
  const RoleIcon = meta.icon;

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">
          <div className="sidebar-brand-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
          </div>
          <span className="sidebar-brand-name">SFSD Portal</span>
        </div>
        <div className="sidebar-role-badge">
          <RoleIcon size={10} />
          {meta.label}
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {groups.map((group) => (
          <div key={group.group} className="nav-group">
            <div className="nav-group-label">{group.group}</div>
            {group.items.map(({ id, label, icon: Icon, badge }) => (
              <button
                key={id}
                className={`nav-link${activePage === id ? ' active' : ''}`}
                onClick={() => navigate(id)}
              >
                <Icon size={15} className="nav-link-icon" />
                {label}
                {badge && activePage !== id && (
                  <span className="nav-badge">{badge > 99 ? '99+' : badge}</span>
                )}
              </button>
            ))}
          </div>
        ))}

        {/* Account section */}
        <div className="nav-group">
          <div className="nav-group-label">Account</div>
          <button
            className={`nav-link${activePage === 'profile' ? ' active' : ''}`}
            onClick={() => navigate('profile')}
          >
            <UserCircle size={15} className="nav-link-icon" />
            Profile & Settings
          </button>
        </div>
      </nav>

      {/* Footer / user */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <Avatar initials={currentUser.avatar} size="sm" />
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{currentUser.name}</div>
            <div className="sidebar-user-email">{currentUser.email}</div>
          </div>
          <button className="icon-btn" onClick={() => { logout(); setAuthView('login'); }} title="Sign out">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
