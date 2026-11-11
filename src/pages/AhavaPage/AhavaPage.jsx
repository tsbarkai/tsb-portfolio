import { isMobile } from '../../components/Hooks/CustomHooks';
import { ReactComponent as AhavaLogo } from '../../assets/ahava-logo.svg';

import './ahava.styles.css';

import ahavaBannerMB from '../../assets/ahava-banner-mb.jpg';
import ahavaBannerDT from '../../assets/ahava-banner-dt.jpg';
import ahavaImage1 from '../../assets/ahava-image1.jpg';
import ahavaImage2 from '../../assets/ahava-image2.jpg';
import ahavaImage3 from '../../assets/ahava-image3.jpg';
import ahavaImage4 from '../../assets/ahava-image4.jpg';

export const AhavaPage = () => (
  <div className='container-portfolio'>
    <div>
      <img
        src={isMobile() ? ahavaBannerMB : ahavaBannerDT}
        className='banner-image'
      />
    </div>
    <div className='wrapper-portfolio'>
      <div className='column-portfolio'>
        {isMobile() ? <AhavaLogo width='140' /> : <AhavaLogo />}
      </div>
      <div className='column-portfolio2'>
        <div className='text-section'>
          <div className='title-3'>product design</div>
          <div className='title-4'>2021 - 2022</div>
        </div>
        <div className='row-portfolio'>
          <div className='text-section'>
            <div className='text-2'>about.</div>
            <div className='text-3'>
              AHAVA is a cosmetic company renowned for transforming the natural
              wonders of the Dead Sea into modern skincare.
            </div>
          </div>
          <div className='text-section'>
            <div className='text-2'>projects.</div>
            <div className='text-3'>
              digital brand guidelines, photoshoot compositions, product designs
              for new integrations & features on site.
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className='wrapper-portfolio-images-ahava'>
      <div className='wrapper-portfolio-image-inner-ahava'>
        <img src={ahavaImage1} className='image' />
        <img src={ahavaImage2} className='image' />
      </div>
      <div className='wrapper-portfolio-image-inner2-ahava'>
        <img src={ahavaImage3} className='image' />
        <img src={ahavaImage4} className='image' />
      </div>
    </div>
  </div>
);
