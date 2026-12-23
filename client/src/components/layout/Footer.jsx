import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGetProfileQuery } from '../../features/profile/profileApiSlice';
import { selectIsAuthenticated } from '../../features/auth/authSlice';
import siteConfig, { resolveProfileLinks } from '../../config/siteConfig';

export const Footer = () => {
  const { data: profile } = useGetProfileQuery();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  const name = siteConfig.name;
  const {
    github: githubUrl,
    linkedin: linkedinUrl,
    facebook: facebookUrl,
    resumeUrl,
    customLinks,
  } = resolveProfileLinks(profile);
  const adminPath = isAuthenticated ? '/admin' : '/admin/login';
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-black/[0.07] bg-white relative z-10">
      <div className="max-w-[1160px] mx-auto px-5">
        {/* Desktop Footer */}
        <div className="hidden md:flex h-[88px] items-center justify-between gap-8">
          <p className="text-[12.5px] font-normal text-[#6E6E73] whitespace-nowrap">
            © {currentYear} {name} · Dhaka (UTC+6)
          </p>

          <nav
            aria-label="Footer navigation"
            className="flex items-center gap-6 text-[12.5px] font-medium text-[#424245]"
          >
            {!isHomePage && (
              <Link to="/" className="hover:text-[#1D1D1F] transition-colors">
                Home
              </Link>
            )}
            <Link to="/projects" className="hover:text-[#1D1D1F] transition-colors">
              Projects
            </Link>
            <Link to="/contact" className="hover:text-[#1D1D1F] transition-colors">
              Contact
            </Link>
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D1D1F] transition-colors"
              >
                GitHub
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D1D1F] transition-colors"
              >
                LinkedIn
              </a>
            )}
            {facebookUrl && (
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D1D1F] transition-colors"
              >
                Facebook
              </a>
            )}
            {customLinks.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D1D1F] transition-colors"
              >
                {item.label}
              </a>
            ))}
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D1D1F] transition-colors"
              >
                Resume
              </a>
            )}
            <Link to={adminPath} className="hover:text-[#1D1D1F] transition-colors">
              Admin
            </Link>
          </nav>
        </div>

        {/* Mobile Footer */}
        <div className="flex md:hidden flex-col justify-center py-6 gap-[12px]">
          <nav
            aria-label="Mobile footer navigation"
            className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[12.5px] font-medium text-[#424245]"
          >
            {!isHomePage && (
              <>
                <Link to="/" className="hover:text-[#1D1D1F] transition-colors">
                  Home
                </Link>
                <span className="text-[#86868B]">·</span>
              </>
            )}
            <Link to="/projects" className="hover:text-[#1D1D1F] transition-colors">
              Projects
            </Link>
            <span className="text-[#86868B]">·</span>
            <Link to="/contact" className="hover:text-[#1D1D1F] transition-colors">
              Contact
            </Link>
            {githubUrl && (
              <>
                <span className="text-[#86868B]">·</span>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1D1D1F] transition-colors"
                >
                  GitHub
                </a>
              </>
            )}
            {facebookUrl && (
              <>
                <span className="text-[#86868B]">·</span>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1D1D1F] transition-colors"
                >
                  Facebook
                </a>
              </>
            )}
            {customLinks.map((item) => (
              <React.Fragment key={item.id}>
                <span className="text-[#86868B]">·</span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1D1D1F] transition-colors"
                >
                  {item.label}
                </a>
              </React.Fragment>
            ))}
            <span className="text-[#86868B]">·</span>
            <Link to={adminPath} className="hover:text-[#1D1D1F] transition-colors">
              Admin
            </Link>
          </nav>

          <p className="text-[11.5px] font-normal text-[#6E6E73]">
            © {currentYear} {name} · Dhaka (UTC+6)
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
