import './App.css';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import NavBar from './components/NavBar.jsx';
import MostPopular from './components/MostPopular.jsx';
import NewCollection from './components/NewCollection.jsx';
import GiftIdeas from './components/GiftIdeas.jsx';
import HolidayCards from './components/HolidayCards.jsx';
import Footer from './components/Footer.jsx';
import BannerTestimonials from './components/BannerTertimonials.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import LangSync from './i18n/LangSync.jsx';
import { ProductSkeleton, GridSkeleton, TextSkeleton } from './components/Skeletons.jsx';

// Pages load on demand; right after the first page is shown, the rest download
// in the background, so moving around the shop is instant.
const pages = {
  Cart: () => import('./components/Cart.jsx'),
  OrderForm: () => import('./components/OrderForm.jsx'),
  OrderConfirmation: () => import('./components/OrderConfirmation.jsx'),
  PlannerDetails: () => import('./components/PlannerDetails.jsx'),
  DiscountedItems: () => import('./components/DiscountedItems.jsx'),
  Planners: () => import('./components/Planners.jsx'),
  GiftBox: () => import('./components/GiftBox.jsx'),
  Cards: () => import('./components/Cards.jsx'),
  CardDetails: () => import('./components/CardDetails.jsx'),
  NotFound: () => import('./components/NotFound.jsx'),
  AboutUs: () => import('./components/AboutUs.jsx'),
  Contact: () => import('./components/Contact.jsx'),
  Delivery: () => import('./components/Delivery.jsx'),
};
const Cart = lazy(pages.Cart);
const OrderForm = lazy(pages.OrderForm);
const OrderConfirmation = lazy(pages.OrderConfirmation);
const PlannerDetails = lazy(pages.PlannerDetails);
const DiscountedItems = lazy(pages.DiscountedItems);
const Planners = lazy(pages.Planners);
const GiftBox = lazy(pages.GiftBox);
const Cards = lazy(pages.Cards);
const CardDetails = lazy(pages.CardDetails);
const NotFound = lazy(pages.NotFound);
const AboutUs = lazy(pages.AboutUs);
const Contact = lazy(pages.Contact);
const Delivery = lazy(pages.Delivery);



function PageFade({ children }) {
  const { pathname } = useLocation();
  // re-mount the page when the path or the language changes (e.g. back/forward between languages)
  const { i18n } = useTranslation();
  return (
    <div key={`${i18n.language}:${pathname}`} className="page-in flex-1 flex flex-col w-full min-w-0">
      {children}
    </div>
  );
}

const lazyPage = (page, skeleton = <TextSkeleton />) => <Suspense fallback={skeleton}>{page}</Suspense>;

// Every page exists twice: Macedonian at "/..." and English at "/en/...".
const pageRoutes = (
  <>
    <Route
      index
      element={
        <>
          <BannerTestimonials />
          <NewCollection />
          <div className="bg-[#cdd0d6] flow-root">
            <MostPopular />
            <HolidayCards />
            <GiftIdeas />
          </div>
        </>
      }
    />
    <Route path="products" element={lazyPage(<Planners />, <GridSkeleton />)} />
    <Route path="product/:id" element={lazyPage(<PlannerDetails />, <ProductSkeleton />)} />
    <Route path="cards" element={lazyPage(<Cards />, <GridSkeleton />)} />
    <Route path="card/:id" element={lazyPage(<CardDetails />, <ProductSkeleton />)} />
    <Route path="sale" element={lazyPage(<DiscountedItems />, <GridSkeleton />)} />
    <Route path="cart" element={lazyPage(<Cart />)} />
    <Route path="order" element={lazyPage(<OrderForm />)} />
    <Route path="confirmation" element={lazyPage(<OrderConfirmation />)} />
    <Route path="gifts" element={lazyPage(<GiftBox />, <GridSkeleton />)} />
    <Route path="about-us" element={lazyPage(<AboutUs />)} />
    <Route path="contact" element={lazyPage(<Contact />)} />
    <Route path="delivery" element={lazyPage(<Delivery />)} />
    <Route path="*" element={lazyPage(<NotFound />)} />
  </>
);

function App() {
  useEffect(() => {
    const load = () => Object.values(pages).forEach((importPage) => importPage().catch(() => {}));
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    const id = idle(load);
    return () => (window.cancelIdleCallback || clearTimeout)(id);
  }, []);

  return (
    <BrowserRouter>
      <LangSync />
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-white">
        <NavBar />
        <PageFade>
          <Routes>
            <Route path="/en">{pageRoutes}</Route>
            <Route path="/">{pageRoutes}</Route>
          </Routes>
        </PageFade>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
