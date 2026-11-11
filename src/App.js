import React, { useEffect, Fragment } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

import { SiteHeader } from './components/SiteHeader';
import { Footer } from './components/Footer';
import {
  HomePage,
  MykaPage,
  AboutPage,
  AhavaPage,
  ResumePage,
  SodastreamPage,
  OakAndLunaPage,
  HomePageNew,
} from './pages';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// The existing pages keep the original footer; homepage-new does not.
const SiteLayout = () => (
  <Fragment>
    <Routes>
      <Route path='/' element={<HomePage />} />
      <Route path='/myka' element={<MykaPage />} />
      <Route path='/ahava' element={<AhavaPage />} />
      <Route path='/about' element={<AboutPage />} />
      <Route path='/homepage' element={<HomePage />} />
      <Route path='/resume' element={<ResumePage />} />
      <Route path='/sodastream' element={<SodastreamPage />} />
      <Route path='/oak-and-luna' element={<OakAndLunaPage />} />
      <Route path='/*' element={<HomePage />} />
    </Routes>
    <Footer />
  </Fragment>
);

const router = (
  <Fragment>
    {/* One header for the whole site — edit components/SiteHeader to change
        it everywhere. */}
    <SiteHeader />
    <ScrollToTop />
    <Routes>
      <Route path='/homepage-new' element={<HomePageNew />} />
      <Route path='/*' element={<SiteLayout />} />
    </Routes>
  </Fragment>
);

export const App = () => <BrowserRouter>{router}</BrowserRouter>;

export default App;
