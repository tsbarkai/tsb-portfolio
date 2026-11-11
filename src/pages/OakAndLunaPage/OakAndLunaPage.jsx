import { isMobile } from '../../components/Hooks/CustomHooks';

import { ReactComponent as OalLogo } from '../../assets/oal-logo.svg';
import { ReactComponent as VisitWebsite } from '../../assets/visit-website.svg';

import '../../styles/styles.css';
import './oak-and-luna.styles.css';

import mainBannerMB from '../../assets/oal-banner-mb.jpg';
import mainBannerDT from '../../assets/oal-banner-dt.jpg';
import oalImage1 from '../../assets/oal-image1.jpg';
import oalImage2 from '../../assets/oal-image2.jpg';
import oalImage3 from '../../assets/oal-image3.jpg';
import oalImage4 from '../../assets/oal-image4.jpg';

export const OakAndLunaPage = () => (
  <div className='container-portfolio'>
    <div>
      <img
        src={isMobile() ? mainBannerMB : mainBannerDT}
        className='banner-image'
      />
    </div>
    <div className='wrapper-portfolio'>
      <div className='column-portfolio'>
        {isMobile() ? <OalLogo width='140' /> : <OalLogo />}
      </div>
      <div className='column-portfolio2'>
        <div className='section-with-link'>
          <div className='text-section'>
            <div className='title-3'>UX/UI Designer</div>
            <div className='title-4'>2022 - present</div>
          </div>
          <div className='visit-website'>
            <VisitWebsite
              onClick={() => window.open('https://www.oakandluna.com/')}
            />
          </div>
        </div>
        <div className='row-portfolio'>
          <div className='text-section'>
            <div className='text-2'>about.</div>
            <div className='text-3'>
              Oak & Luna is a custom designer jewelry brand that aspires to
              empower women with personalized, high-quality jewelry inspired by
              beauty, power and strength.
            </div>
          </div>
          <div className='text-section'>
            <div className='text-2'>projects.</div>
            <div className='text-3'>
              website UI redesign, UX/UI, design system implementation, landing
              pages, key club branding and email templates.
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className='wrapper-portfolio-images-oal'>
      <img src={oalImage1} className='image' />
      <div className='wrapper-portfolio-image-inner'>
        <img src={oalImage2} className='image' />
        <img src={oalImage3} className='image' />
      </div>
      <img src={oalImage4} className='image' />
    </div>
  </div>
);
