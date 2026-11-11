import { isMobile } from '../../components/Hooks/CustomHooks';

import sodastreamImage1 from '../../assets/sodastream-image1.jpg';
import sodastreamImage2 from '../../assets/sodastream-image2.jpg';
import sodastreamImage3 from '../../assets/sodastream-image3.jpg';
import sodaStreamBannerMB from '../../assets/sodastream-banner-mb.jpg';
import sodaStreamBannerDT from '../../assets/sodastream-banner-dt.jpg';

import { SodastreamLogo } from '../../assets/sodastream-logo';

import './sodastream.styles.css';
import '../../styles/styles.css';

export const SodastreamPage = () => (
  <div className='container-portfolio'>
    <div>
      <img
        src={isMobile() ? sodaStreamBannerMB : sodaStreamBannerDT}
        className='banner-image'
      />
    </div>
    <div className='wrapper-portfolio'>
      <div className='column-portfolio'>
        {isMobile() ? <SodastreamLogo width='140' /> : <SodastreamLogo />}
      </div>
      <div className='column-portfolio2'>
        <div className='text-section'>
          <div className='title-3'>digital marketing design</div>
          <div className='title-4'>2019- 2021</div>
        </div>
        <div className='row-portfolio'>
          <div className='text-section'>
            <div className='text-2'>about.</div>
            <div className='text-3'>
              SodaStream strives to transform the way the world drinks sparkling
              water while protecting the environment by reducing single-use
              plastic.
            </div>
          </div>
          <div className='text-section'>
            <div className='text-2'>projects.</div>
            <div className='text-3'>
              email marketing, landing pages & PPC campaigns
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className='wrapper-portfolio-images'>
      <img src={sodastreamImage1} className='image' />
      <div className='sodastream-column'>
        <img src={sodastreamImage2} className='image' />
        <img src={sodastreamImage3} className='image' />
      </div>
    </div>
  </div>
);
