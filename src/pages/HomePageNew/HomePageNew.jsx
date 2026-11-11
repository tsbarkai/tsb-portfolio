import { Fragment, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import { GradientBackdrop } from '../../components/GradientBackdrop';

import { ReactComponent as AhavaLogo } from '../../assets/ahava-logo.svg';
import { ReactComponent as MykaLogo } from '../../assets/myka-logo.svg';
import { ReactComponent as OalLogo } from '../../assets/oal-logo.svg';
import { SodastreamLogo } from '../../assets/sodastream-logo';

import sodastreamBannerDT from '../../assets/sodastream-banner-dt.jpg';
import sodastreamBannerMB from '../../assets/sodastream-banner-mb.jpg';
import ahavaBannerDT from '../../assets/ahava-banner-dt.jpg';
import ahavaBannerMB from '../../assets/ahava-banner-mb.jpg';
import mykaBannerDT from '../../assets/myka-banner-dt.jpg';
import mykaBannerMB from '../../assets/myka-banner-mb.jpg';
import oalBannerDT from '../../assets/oal-banner-dt.jpg';
import oalBannerMB from '../../assets/oal-banner-mb.jpg';
import aboutPortrait from '../../assets/about-image1.jpg';

import './homepage-new.styles.css';

const PROJECTS = [
  {
    to: '/sodastream',
    name: 'SodaStream',
    role: 'digital marketing design',
    years: '2019 — 2021',
    banner: sodastreamBannerDT,
    bannerMobile: sodastreamBannerMB,
    Logo: SodastreamLogo,
  },
  {
    to: '/ahava',
    name: 'AHAVA',
    role: 'product design',
    years: '2021 — 2022',
    banner: ahavaBannerDT,
    bannerMobile: ahavaBannerMB,
    Logo: AhavaLogo,
  },
  {
    to: '/myka',
    name: 'MYKA',
    role: 'UX/UI design',
    years: '2022 — present',
    banner: mykaBannerDT,
    bannerMobile: mykaBannerMB,
    Logo: MykaLogo,
  },
  {
    to: '/oak-and-luna',
    name: 'Oak & Luna',
    role: 'UX/UI design',
    years: '2022 — present',
    banner: oalBannerDT,
    bannerMobile: oalBannerMB,
    Logo: OalLogo,
  },
];

const NAME = 'talia sirelle barkai';
const WORDS = NAME.split(' ');

// How far the cursor's pull reaches, and how far a letter can travel.
const REACH = 340;
const LIFT = 52;
const SWELL = 0.18;
const TILT = 7;

// The name clears the screen over this much of a scroll.
const EXIT_DISTANCE = 0.9;
// The whole name turns once, as one piece, while the row swings round to a
// down-left diagonal and slides off that way.
const SPIN = 360;
const DIAGONAL = 34;
const TRAVEL_X = 0.85;
const TRAVEL_Y = 0.8;

export const HomePageNew = () => {
  const nameRef = useRef(null);
  const railRef = useRef(null);

  // Slides scale up as they rise into view, so the column reads as a
  // carousel rather than a plain list.
  useEffect(() => {
    const rail = railRef.current;

    if (!rail) return undefined;

    const slides = Array.from(rail.querySelectorAll('.hpnew-slide'));

    let frame = null;

    const apply = () => {
      frame = null;

      const viewport = window.innerHeight;

      slides.forEach((slide) => {
        const { top, height } = slide.getBoundingClientRect();
        const centre = top + height / 2;
        // 0 while the slide's centre is still at the bottom edge, 1 once it
        // has climbed to the middle of the screen.
        const entered = (viewport - centre) / (viewport * 0.5);

        slide.style.setProperty(
          '--enter',
          Math.min(1, Math.max(0, entered)).toFixed(3),
        );
      });
    };

    const handleScroll = () => {
      if (frame === null) frame = window.requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  // The name slides off to the left as the page scrolls.
  useEffect(() => {
    const name = nameRef.current;

    if (!name) return undefined;

    let frame = null;

    const twists = !window.matchMedia('(prefers-reduced-motion: reduce)')
      .matches;

    const apply = () => {
      frame = null;

      const span = window.innerHeight * EXIT_DISTANCE;
      const progress = Math.min(1, Math.max(0, window.scrollY / span));

      const x = -progress * window.innerWidth * TRAVEL_X;
      const y = progress * window.innerHeight * TRAVEL_Y;

      name.style.opacity = `${1 - progress * 0.35}`;

      if (!twists) {
        name.style.transform = `translate(${x}px, ${y}px)`;

        return;
      }

      // rotate() swings the row off horizontal onto the diagonal;
      // rotate3d around that same (1, -1, 0) axis turns the name about the
      // diagonal itself, so the whole word orbits as one piece.
      name.style.transform =
        `translate(${x}px, ${y}px) ` +
        `rotate(${-progress * DIAGONAL}deg) ` +
        `rotate3d(1, -1, 0, ${progress * SPIN}deg)`;
    };

    const handleScroll = () => {
      if (frame === null) frame = window.requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Letters lift toward the cursor on hover.
  useEffect(() => {
    const name = nameRef.current;

    if (!name) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const chars = Array.from(name.querySelectorAll('.hpnew-char'));

    let frame = null;
    let pending = null;

    const apply = () => {
      frame = null;

      const point = pending;

      pending = null;
      if (!point) return;

      chars.forEach((char) => {
        // offsetLeft/offsetTop are layout values, so they ignore the
        // transforms being applied here — no feedback loop.
        const cx = char.offsetLeft + char.offsetWidth / 2;
        const cy = char.offsetTop + char.offsetHeight / 2;
        const distance = Math.hypot(point.x - cx, point.y - cy);
        const falloff = Math.max(0, 1 - distance / REACH);
        // Eased rather than squared, so letters either side of the cursor
        // join in instead of only the one directly under it.
        const strength = falloff * falloff * (3 - 2 * falloff);
        // Letters lean away from the cursor, which reads as momentum.
        const lean = cx < point.x ? -1 : 1;

        char.style.transform = strength
          ? `translateY(${-LIFT * strength}px) scale(${1 + SWELL * strength}) rotate(${lean * TILT * strength}deg)`
          : '';
      });
    };

    const handlePointerMove = ({ clientX, clientY }) => {
      const { left, top } = name.getBoundingClientRect();

      pending = { x: clientX - left, y: clientY - top };
      if (frame === null) frame = window.requestAnimationFrame(apply);
    };

    const handlePointerLeave = () => {
      pending = null;

      if (frame !== null) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }

      // Letters ease home via the CSS transition on .hpnew-char.
      chars.forEach((char) => {
        char.style.transform = '';
      });
    };

    name.addEventListener('pointermove', handlePointerMove);
    name.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      name.removeEventListener('pointermove', handlePointerMove);
      name.removeEventListener('pointerleave', handlePointerLeave);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className='hpnew'>
      <GradientBackdrop />

      <header className='hpnew-hero tsb-container'>
        <div className='hpnew-meta'>
          <strong>Born in NY.</strong> Based in TLV.
        </div>

        {/* Words are the unit that wraps; letters inside them never split. */}
        <h1 className='hpnew-name' ref={nameRef} aria-label={NAME}>
          {WORDS.map((word, wordIndex) => (
            <Fragment key={`${word}-${wordIndex}`}>
              {/* A real text node, so the gap is a valid wrap point. */}
              {wordIndex > 0 ? ' ' : null}
              <span className='hpnew-word' aria-hidden='true'>
                {[...word].map((char, charIndex) => (
                  <span className='hpnew-char' key={`${char}-${charIndex}`}>
                    {char}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </h1>

        <p className='hpnew-tagline'>
          A detail-oriented UX/UI designer and problem-solver who loves crafting{' '}
          <em>engaging digital experiences</em> for e-commerce brands.
        </p>

        <div className='hpnew-actions'>
          <Link className='hpnew-btn hpnew-btn-primary' to='/'>
            See My Work <span className='hpnew-arrow'>&#8599;</span>
          </Link>
          <Link className='hpnew-btn hpnew-btn-secondary' to='/about'>
            More About Me <span className='hpnew-arrow'>&#8599;</span>
          </Link>
        </div>
      </header>

      {/* Vertical carousel: cards scale up as they rise into view. */}
      <div className='hpnew-rail' ref={railRef}>
        {PROJECTS.map(
          ({ to, name, role, years, banner, bannerMobile, Logo }) => (
            <Link
              className='hpnew-slide'
              key={to}
              to={to}
              aria-label={`${name} — ${role}`}
            >
              <div className='hpnew-slide-frame'>
                {/* The desktop banner is 3.2:1, far wider than a portrait
                    phone card, so narrow screens get the 1.6:1 cut. */}
                <picture>
                  <source media='(max-width: 800px)' srcSet={bannerMobile} />
                  <img className='hpnew-slide-image' src={banner} alt='' />
                </picture>

                {/* The brand marks are solid black, so they sit on a chip
                    rather than straight on the photograph. */}
                <div className='hpnew-slide-badge'>
                  <span className='hpnew-slide-logo'>
                    <Logo />
                  </span>

                  <span className='hpnew-slide-meta'>
                    <span className='hpnew-slide-role'>{role}</span>
                    <span className='hpnew-slide-years'>{years}</span>
                  </span>
                </div>

                <span className='hpnew-slide-arrow'>&#8599;</span>
              </div>
            </Link>
          ),
        )}

        {/* Last card in the stack, so the story still lands for anyone who
            scrolls past the projects instead of clicking into them. */}
        <section className='hpnew-about-section'>
          <div className='hpnew-about-frame'>
            <div className='hpnew-about'>
              <img
                className='hpnew-about-portrait'
                src={aboutPortrait}
                alt='Talia Sirelle Barkai'
              />

              <div className='hpnew-about-copy'>
                <p className='hpnew-about-eyebrow'>about.</p>

                <h2 className='hpnew-about-title'>
                  A UX/UI designer who loves the details.
                </h2>

                <p className='hpnew-about-text'>
                  Born in NY, based in TLV. I have over 10 years of hands-on
                  experience spanning digital marketing, graphic design and
                  UX/UI, delivering end-to-end designs for e-commerce brands
                  including Oak and Luna, AHAVA and SodaStream.
                </p>

                <Link className='hpnew-btn hpnew-btn-primary' to='/about'>
                  More About Me <span className='hpnew-arrow'>&#8599;</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
