import { Link } from 'react-router-dom';

import { MainIcon } from '../../assets/MainIcon';
import { ThemeToggle } from '../ThemeToggle';

import './site-header.styles.css';

// CV is folded into About later on, so it stays out of the nav for now.
// Home is dropped too — the logo is the way back.
const navItems = [
  { label: 'Work', to: '/' },
  { label: 'About', to: '/about' },
];

export const SiteHeader = () => (
  <header className='site-header'>
    <div className='site-header-inner tsb-container'>
      <Link
        className='site-header-logo'
        to='/homepage-new'
        aria-label='tsb — home'
      >
        {/* currentColor lets the CSS hover state recolor the mark. */}
        <MainIcon color='currentColor' />
      </Link>

      <nav className='site-header-nav'>
        {navItems.map(({ label, to }) => (
          <Link key={label} to={to}>
            {label}
          </Link>
        ))}
        <a href='mailto:tsbarkai@gmail.com'>Contact</a>

        <ThemeToggle />
      </nav>
    </div>
  </header>
);
