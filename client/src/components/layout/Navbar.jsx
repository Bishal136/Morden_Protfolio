import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { LayoutDashboard, LogOut, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { selectIsAuthenticated, logout } from '../../features/auth/authSlice';
import { useLogoutUserMutation } from '../../features/auth/authApiSlice';
import { useGetProfileQuery } from '../../features/profile/profileApiSlice';
import siteConfig from '../../config/siteConfig';
import { APPLE_SPRING_SNAPPY } from '../../utils/appleMotion';

const ResumeDocIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0"
  >
    <path
      d="M8.75 1.16667H3.5C2.85571 1.16667 2.33337 1.689 2.33337 2.33333V11.6667C2.33337 12.311 2.85571 12.8333 3.5 12.8333H10.5C11.1443 12.8333 11.6666 12.311 11.6666 11.6667V4.08333L8.75 1.16667Z"
      stroke="#E4E4E7"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.16663 1.16667V3.5C8.16663 4.14433 8.68896 4.66667 9.33337 4.66667H11.6666"
      stroke="#E4E4E7"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.83337 5.25H4.66663"
      stroke="#E4E4E7"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.33337 7.58333H4.66663"
      stroke="#E4E4E7"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.33337 9.91667H4.66663"
      stroke="#E4E4E7"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutUser] = useLogoutUserMutation();
  const { data: profile } = useGetProfileQuery();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser().unwrap();
    } catch {
      dispatch(logout());
    }
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Projects', path: '/projects' },
    { name: 'Contact', path: '/contact' },
  ];

  const resumeUrl = profile?.resumeUrl || siteConfig.resumeUrl;
  const displayName = profile?.name || siteConfig.name;

  return (
    <header className="sticky top-[14px] md:top-[20px] mt-[14px] md:mt-[20px] z-50 w-full px-4 sm:px-5 max-w-[1160px] mx-auto">
      {/* Apple Translucent Liquid-Glass Floating Pill Chrome */}
      <div
        className={`apple-glass rounded-[16px] md:rounded-[18px] h-[56px] md:h-[60px] px-[10px] md:px-[14px] flex items-center justify-between gap-2 transition-[box-shadow,border-color] duration-300 border ${
          scrolled
            ? 'border-white/90 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.98),0_0_0_1px_rgba(15,23,42,0.08),0_14px_38px_-10px_rgba(15,23,42,0.14)]'
            : 'border-white/90 shadow-[inset_0_1.5px_0_rgba(255,255,255,1),0_0_0_1px_rgba(15,23,42,0.055),0_10px_28px_-8px_rgba(15,23,42,0.08)]'
        }`}
      >
        {/* Left: <BB/> Glossy Keycap + Display Brand Name */}
        <Link
          to="/"
          className="flex items-center gap-[9px] md:gap-[12px] group rounded-[10px] shrink-0 active:scale-[0.97] transition-transform duration-100"
          aria-label="Bishal Biswas Portfolio Home"
        >
          <div className="w-[44px] h-[36px] md:w-[48px] md:h-[38px] rounded-[10px] md:rounded-[11px] apple-glossy-pill-light flex items-center justify-center font-mono font-bold text-[11px] md:text-[12px] leading-none transition-all duration-200">
            <span className="text-[#0071E3]">&lt;</span>
            <span className="text-[#1D1D1F]">BB</span>
            <span className="text-[#0071E3]">/&gt;</span>
          </div>

          <div className="flex flex-col justify-center">
            <span className="font-display font-bold text-[14px] md:text-[15px] tracking-[-0.025em] text-[#1D1D1F] leading-[1.2]">
              {displayName}
            </span>
            <span className="font-sans text-[9px] md:text-[9.5px] font-semibold tracking-[0.11em] text-[#6E6E73] uppercase leading-[1.2] mt-[2px]">
              <span className="md:hidden">FULL-STACK DEV</span>
              <span className="hidden md:inline">FULL-STACK DEVELOPER</span>
            </span>
          </div>
        </Link>

        {/* Center: Apple Segmented Pill Control with spring-gliding glossy pill */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center bg-[#ECEDF1]/85 border border-black/[0.05] shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] rounded-full p-[3px] h-[38px]"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) =>
                `relative w-[88px] h-[32px] rounded-full text-[13px] tracking-[-0.01em] flex items-center justify-center transition-colors duration-150 ${
                  isActive
                    ? 'text-[#1D1D1F] font-semibold'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F] font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="apple-nav-pill"
                      transition={APPLE_SPRING_SNAPPY}
                      className="absolute inset-0 apple-glossy-pill-light rounded-full"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: Glossy Resume Pill + Mobile Menu Trigger */}
        <div className="flex items-center gap-[7px] md:gap-2 shrink-0">
          {resumeUrl && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative overflow-hidden h-[36px] md:h-[38px] px-3.5 md:px-4 min-w-[84px] md:min-w-[108px] rounded-full apple-glossy-pill-dark text-white text-[12px] md:text-[13px] font-medium tracking-[-0.01em] inline-flex items-center justify-center gap-1.5 transition-transform duration-150 active:scale-[0.97]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-[180%] group-hover:translate-x-[260%] transition-transform duration-700"
              />
              <ResumeDocIcon />
              <span className="relative z-10">Resume</span>
            </a>
          )}

          {isAuthenticated && (
            <Link
              to="/admin"
              className="hidden md:inline-flex items-center justify-center w-[38px] h-[38px] rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-black/[0.06] text-[#424245] hover:text-[#1D1D1F] transition-colors active:scale-[0.97]"
              title="Admin Dashboard"
              aria-label="Admin Dashboard"
            >
              <LayoutDashboard size={15} />
            </Link>
          )}

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-[36px] h-[36px] rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-black/[0.06] flex flex-col items-center justify-center gap-[4px] transition-colors active:scale-[0.95]"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X size={16} className="text-[#1D1D1F]" />
            ) : (
              <>
                <span className="w-4 h-[1.5px] rounded-full bg-[#1D1D1F] block" />
                <span className="w-4 h-[1.5px] rounded-full bg-[#1D1D1F] block" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Spring Popover Menu anchored to top-right trigger (floats over content without layout shift) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={APPLE_SPRING_SNAPPY}
            style={{ transformOrigin: 'top right' }}
            className="md:hidden absolute left-4 right-4 top-full mt-2 bg-white/95 backdrop-blur-2xl backdrop-saturate-[180%] border border-black/[0.08] rounded-[18px] p-3 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.18),0_4px_14px_-4px_rgba(0,0,0,0.06)] space-y-2 z-50"
          >
            <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-4 py-2.5 rounded-[12px] text-[13.5px] transition-colors active:scale-[0.99] ${
                      isActive
                        ? 'bg-[#F5F5F7] text-[#1D1D1F] font-semibold border border-black/[0.05]'
                        : 'text-[#6E6E73] hover:bg-[#F5F5F7]/60 hover:text-[#1D1D1F] font-medium'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </nav>

            {isAuthenticated && (
              <div className="pt-2 border-t border-black/[0.06] flex items-center justify-between px-1">
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#1D1D1F] font-semibold"
                >
                  <LayoutDashboard size={14} />
                  <span>Admin Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="inline-flex items-center gap-1 text-xs text-red-600 font-medium px-3 py-1.5 rounded-full bg-red-50 border border-red-200"
                >
                  <LogOut size={13} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
