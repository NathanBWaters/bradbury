import React, { useEffect, useRef, useState } from 'react';
import {
  Flame,
  Award,
  Zap,
  Snowflake,
  Search,
  PlusCircle,
  Sun,
  Moon,
  Scroll,
  Volume2,
  VolumeX,
  User,
  LogIn,
  Cloud,
  CloudOff,
  SlidersHorizontal,
  Smartphone,
  ChevronRight
} from 'lucide-react';

const THEME_OPTIONS = [
  { id: 'parchment', label: 'Parchment', icon: Sun },
  { id: 'sepia', label: 'Sepia', icon: Scroll },
  { id: 'nocturnal', label: 'Nocturnal', icon: Moon }
];

const POPOVER_ID = 'topbar-prefs-popover';

function hasNativePopover() {
  return (
    typeof HTMLElement !== 'undefined' &&
    Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover')
  );
}

export default function TopBar({
  currentView,
  streakStats,
  rewards,
  theme = 'parchment',
  soundEnabled = true,
  onToggleSound,
  onToggleTheme,
  onSelectTheme,
  onOpenSearch,
  onNavigateHome,
  onNavigateTonight,
  onNavigateExplore,
  onNavigateJournal,
  onOpenExternalModal,
  onOpenProfileModal,
  onOpenPwaModal,
  authUser,
  syncStatus,
  onSignIn
}) {
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const nativePopover = hasNativePopover();

  useEffect(() => {
    const triggerEl = triggerRef.current;
    const popEl = popoverRef.current;
    if (!triggerEl || !popEl) return undefined;

    if (nativePopover) {
      popEl.setAttribute('popover', 'auto');
      triggerEl.setAttribute('popovertarget', POPOVER_ID);
      triggerEl.setAttribute('popovertargetaction', 'toggle');
      const onToggle = (ev) => {
        setMenuOpen(ev.newState === 'open');
      };
      popEl.addEventListener('toggle', onToggle);
      return () => {
        popEl.removeEventListener('toggle', onToggle);
      };
    }

    // Manual fallback only for older browsers without native Popover API
    const onDocClick = (ev) => {
      if (!popEl.contains(ev.target) && !triggerEl.contains(ev.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (ev) => {
      if (ev.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [nativePopover]);

  function closePopover() {
    const popEl = popoverRef.current;
    if (nativePopover && popEl && typeof popEl.hidePopover === 'function') {
      try {
        if (popEl.matches(':popover-open')) {
          popEl.hidePopover();
        }
      } catch {
        // ignore if already closed
      }
    }
    setMenuOpen(false);
  }

  function handleTriggerClick() {
    if (!nativePopover) {
      setMenuOpen((prev) => !prev);
    }
  }

  function handleChooseTheme(nextTheme) {
    if (onSelectTheme) {
      onSelectTheme(nextTheme);
    } else if (onToggleTheme) {
      onToggleTheme();
    }
  }

  const firstName =
    authUser?.displayName?.split(' ')[0] || authUser?.email?.split('@')[0] || 'Account';
  const isExploreActive =
    currentView === 'choose-type' ||
    currentView === 'choose-genre' ||
    currentView === 'shelf';

  const isLitToday = Boolean(streakStats.completedToday);
  const isFrozenSaved = streakStats.streakState === 'frozen_saved';
  const isAtRisk = streakStats.streakState === 'at_risk';

  const pillStateClass = isLitToday
    ? 'is-lit-today'
    : isFrozenSaved
    ? 'is-frozen-saved'
    : isAtRisk
    ? 'is-at-risk'
    : 'is-unlit';

  const streakTooltip = isLitToday
    ? `${streakStats.litFlameStreak}-day streak lit today (${streakStats.todayCount}/3 toward Gold Night) • ${streakStats.goldNights} Gold${
        rewards ? ` • Lv ${rewards.level}` : ''
      }`
    : isFrozenSaved
    ? `Streak Freeze saved your ${streakStats.litFlameStreak}-day streak — read 1 work tonight to keep it going.`
    : isAtRisk
    ? `Your ${streakStats.litFlameStreak}-day streak is unlit today — read 1 work before midnight!`
    : 'Start your daily reading streak tonight!';

  return (
    <header className="masthead" role="banner">
      <div className="masthead-inner">
        <div className="brand-group">
          <button
            type="button"
            className="brand-title-btn"
            id="brand-home-link"
            onClick={onNavigateHome}
            aria-label="Bradbury 1000 Home"
          >
            <span className="brand-title">Bradbury 1000</span>
          </button>

          <nav className="desktop-masthead-nav" aria-label="Main sections">
            <button
              type="button"
              id="nav-desktop-home"
              className={`desktop-nav-link ${currentView === 'home' ? 'active' : ''}`}
              aria-current={currentView === 'home' ? 'page' : undefined}
              onClick={onNavigateHome}
            >
              Ritual
            </button>
            <button
              type="button"
              id="nav-desktop-tonight"
              className={`desktop-nav-link ${currentView === 'tonight' ? 'active' : ''}`}
              aria-current={currentView === 'tonight' ? 'page' : undefined}
              onClick={onNavigateTonight}
            >
              For You
            </button>
            <button
              type="button"
              id="nav-desktop-explore"
              className={`desktop-nav-link ${isExploreActive ? 'active' : ''}`}
              aria-current={isExploreActive ? 'page' : undefined}
              onClick={onNavigateExplore}
            >
              Explore
            </button>
            <button
              type="button"
              id="nav-desktop-journal"
              className={`desktop-nav-link ${currentView === 'journal' ? 'active' : ''}`}
              aria-current={currentView === 'journal' ? 'page' : undefined}
              onClick={onNavigateJournal}
            >
              Ledger
            </button>
          </nav>
        </div>

        <div className="streak-cluster">
          <button
            type="button"
            id="topbar-ledger-btn"
            key={`streak-${streakStats.litFlameStreak}-${isLitToday ? 'lit' : 'dim'}`}
            className={`streak-ledger-pill ${pillStateClass}`}
            onClick={onNavigateJournal}
            title={streakTooltip}
            aria-label={`${streakStats.litFlameStreak}-day streak (${
              isLitToday ? 'lit today' : 'unlit today'
            }), ${streakStats.goldNights} Gold Nights. Open ledger.`}
          >
            <span
              className={`ledger-pill-part ${
                isFrozenSaved ? 'freeze' : isLitToday ? 'flame-lit' : 'flame-unlit'
              }`}
            >
              {isFrozenSaved ? (
                <Snowflake size={14} aria-hidden="true" />
              ) : (
                <Flame
                  size={14}
                  aria-hidden="true"
                  fill={isLitToday ? 'currentColor' : 'none'}
                  strokeWidth={isLitToday ? 2.2 : 1.9}
                  className={isLitToday ? 'topbar-flame-icon lit' : 'topbar-flame-icon'}
                />
              )}
              <span>{streakStats.litFlameStreak}</span>
            </span>
          </button>

          <button
            type="button"
            id="topbar-search-btn"
            className="topbar-ghost-btn topbar-search-btn"
            onClick={onOpenSearch}
            title="Search titles, authors, or places"
            aria-label="Search titles"
          >
            <Search size={17} aria-hidden="true" />
            <span className="topbar-search-label">Search</span>
            <kbd className="topbar-kbd" aria-hidden="true">
              ⌘K
            </kbd>
          </button>

          <button
            ref={triggerRef}
            type="button"
            id="topbar-menu-btn"
            className={`topbar-ghost-btn topbar-menu-trigger ${menuOpen ? 'is-open' : ''}`}
            onClick={handleTriggerClick}
            aria-expanded={menuOpen}
            aria-controls={POPOVER_ID}
            aria-label={
              authUser
                ? `Account and preferences (${firstName})`
                : 'Reading preferences and account'
            }
            title="Theme, sound, log book & account"
          >
            {authUser?.photoURL ? (
              <span className="topbar-avatar-wrap">
                <img
                  src={authUser.photoURL}
                  alt=""
                  className="avatar-img"
                  referrerPolicy="no-referrer"
                />
                {syncStatus === 'error' && (
                  <span className="topbar-sync-dot error" aria-hidden="true" />
                )}
              </span>
            ) : (
              <SlidersHorizontal size={17} aria-hidden="true" />
            )}
            {authUser && <span className="topbar-account-name">{firstName}</span>}
          </button>

          <div
            ref={popoverRef}
            id={POPOVER_ID}
            className={`topbar-prefs-popover ${
              !nativePopover && menuOpen ? 'is-fallback-open' : ''
            }`}
            aria-label="Reading preferences and account"
          >
            {/* Account Header */}
            <div className="prefs-account-section">
              {authUser ? (
                <div className="prefs-account-identity">
                  {authUser.photoURL ? (
                    <img
                      src={authUser.photoURL}
                      alt=""
                      className="avatar-img"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="prefs-avatar-fallback" aria-hidden="true">
                      <User size={15} />
                    </span>
                  )}
                  <div className="prefs-account-copy">
                    <strong>{authUser.displayName || firstName}</strong>
                    <span>{authUser.email}</span>
                  </div>
                  <span className={`prefs-sync-chip ${syncStatus}`}>
                    {syncStatus === 'error' ? (
                      <>
                        <CloudOff size={12} aria-hidden="true" />
                        <span>Offline</span>
                      </>
                    ) : (
                      <>
                        <Cloud size={12} aria-hidden="true" />
                        <span>{syncStatus === 'syncing' ? 'Syncing' : 'Synced'}</span>
                      </>
                    )}
                  </span>
                </div>
              ) : (
                <div className="prefs-signin-row">
                  <div className="prefs-account-copy">
                    <strong>Sync your ledger</strong>
                    <span>Streaks across all devices</span>
                  </div>
                  <button
                    type="button"
                    id="sign-in-btn"
                    className="btn-primary prefs-signin-btn"
                    onClick={() => {
                      closePopover();
                      onSignIn && onSignIn();
                    }}
                  >
                    <LogIn size={14} aria-hidden="true" />
                    <span>Sign in</span>
                  </button>
                </div>
              )}
            </div>

            {/* Paper Theme Selector */}
            <div className="prefs-section">
              <div className="prefs-section-label">Paper Theme</div>
              <div className="prefs-theme-grid" role="group" aria-label="Choose reading theme">
                {THEME_OPTIONS.map((opt) => {
                  const IconComp = opt.icon;
                  const active = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      id={`topbar-theme-${opt.id}`}
                      className={`prefs-theme-btn ${active ? 'active' : ''}`}
                      aria-pressed={active}
                      onClick={() => handleChooseTheme(opt.id)}
                    >
                      <IconComp size={14} aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Preferences & Actions */}
            <div className="prefs-section prefs-action-list">
              <button
                type="button"
                id="sound-toggle-btn"
                className="prefs-row-btn"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
              >
                <span className="prefs-row-left">
                  {soundEnabled ? (
                    <Volume2 size={16} aria-hidden="true" />
                  ) : (
                    <VolumeX size={16} aria-hidden="true" />
                  )}
                  <span>Celebration Sounds</span>
                </span>
                <span className={`prefs-status-pill ${soundEnabled ? 'is-on' : ''}`}>
                  {soundEnabled ? 'On' : 'Muted'}
                </span>
              </button>

              <button
                type="button"
                id="log-external-book-btn"
                className="prefs-row-btn"
                onClick={() => {
                  closePopover();
                  onOpenExternalModal && onOpenExternalModal();
                }}
              >
                <span className="prefs-row-left">
                  <PlusCircle size={16} aria-hidden="true" />
                  <span>Log External Book</span>
                </span>
                <ChevronRight size={15} className="prefs-row-chevron" aria-hidden="true" />
              </button>

              <button
                type="button"
                id="profile-settings-btn"
                className="prefs-row-btn"
                onClick={() => {
                  closePopover();
                  onOpenProfileModal && onOpenProfileModal();
                }}
              >
                <span className="prefs-row-left">
                  <User size={16} aria-hidden="true" />
                  <span>Account &amp; ElevenReader</span>
                </span>
                <ChevronRight size={15} className="prefs-row-chevron" aria-hidden="true" />
              </button>

              {onOpenPwaModal && (
                <button
                  type="button"
                  id="topbar-pwa-btn"
                  className="prefs-row-btn"
                  onClick={() => {
                    closePopover();
                    onOpenPwaModal();
                  }}
                >
                  <span className="prefs-row-left">
                    <Smartphone size={16} aria-hidden="true" />
                    <span>Offline App &amp; Install</span>
                  </span>
                  <ChevronRight size={15} className="prefs-row-chevron" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Quiet Progress Footer */}
            <button
              type="button"
              className="prefs-ledger-footer"
              onClick={() => {
                closePopover();
                onNavigateJournal && onNavigateJournal();
              }}
            >
              <span className="prefs-stat-item">
                <Award size={13} aria-hidden="true" />
                <span>{streakStats.goldNights} Gold</span>
              </span>
              {rewards && (
                <>
                  <span aria-hidden="true">•</span>
                  <span className="prefs-stat-item" id="topbar-level-chip">
                    <Zap size={13} fill="currentColor" aria-hidden="true" />
                    <span>
                      Lv {rewards.level} · {rewards.title}
                    </span>
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
