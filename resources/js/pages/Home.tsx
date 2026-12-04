import { Head } from '@inertiajs/react';
import React, { useEffect, useMemo, useState } from 'react';
import '../../css/landing.css';
import { PIECES, PieceItem } from '@/components/landing/data';
import { HeroSection } from '@/components/landing/HeroSection';
import { HouseSection } from '@/components/landing/HouseSection';
import { JewelleryGrid } from '@/components/landing/JewelleryGrid';
import { JewelleryIntro } from '@/components/landing/JewelleryIntro';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { LandingHeader } from '@/components/landing/LandingHeader';
import { InstagramGlimpseItem, RailSection } from '@/components/landing/RailSection';
import { StatementSection } from '@/components/landing/StatementSection';
import { StonesSection } from '@/components/landing/StonesSection';
import { VisitSection } from '@/components/landing/VisitSection';
import { useScrollReveal } from '@/components/landing/useLandingAnimations';

interface DynamicProduct {
  id: number;
  slug: string;
  title: string;
  sku: string;
  price: number;
  currency: string;
  formatted_price: string;
  short_description?: string;
  image_url: string | null;
  alt?: string;
  stones?: string[];
  is_feature?: boolean;
  bg?: string | null;
  category_slug?: string;
}

interface HomeProps {
  title?: string;
  description?: string;
  jewelleryProducts?: DynamicProduct[];
  instagramGlimpses?: InstagramGlimpseItem[];
}

export default function Home({
  jewelleryProducts = [],
  instagramGlimpses = [],
}: HomeProps) {
  const [activeView, setActiveView] = useState<'home' | 'jewellery'>('home');

  // Trigger scroll reveal animations
  useScrollReveal([activeView]);

  // Handle URL hash changes
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.slice(1);
      const isJewellery = hash === 'jewellery';

      if (isJewellery) {
        setActiveView('jewellery');
        window.scrollTo(0, 0);
      } else {
        setActiveView('home');
        if (hash && hash !== 'top') {
          const el = document.getElementById(hash);
          if (el) {
            setTimeout(() => {
              el.scrollIntoView({ behavior: 'smooth' });
            }, 50);
          }
        } else if (hash === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };

    // Initial check
    handleHash();

    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleNavigate = (target: string) => {
    if (target === '#jewellery') {
      setActiveView('jewellery');
      window.location.hash = 'jewellery';
      window.scrollTo(0, 0);
      return;
    }

    // Navigating to a section on home
    setActiveView('home');
    const id = target.replace('#', '');
    window.location.hash = id;

    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  const handleSelectStoneFromStones = (_stoneKey: string) => {
    setActiveView('jewellery');
    window.location.hash = 'jewellery';
    window.scrollTo(0, 0);
  };

  // Convert jewelleryProducts from database or fallback to static items
  const allJewelleryPieces: PieceItem[] = useMemo(() => {
    if (jewelleryProducts && jewelleryProducts.length > 0) {
      return jewelleryProducts.map((p) => ({
        id: p.id,
        title: p.title,
        stones: p.stones && p.stones.length > 0 ? p.stones : ['diamond'],
        bg: p.is_feature && p.bg ? p.bg : undefined,
        image_url: p.image_url,
        price: p.price,
        formatted_price: p.formatted_price,
        sku: p.sku,
        slug: p.slug,
        category_slug: p.category_slug,
      }));
    }
    return PIECES;
  }, [jewelleryProducts]);

  return (
    <div className="kothari-landing">
      <Head>
        <title>Kothari 1937 · Fine Jewellery · Altamount Road, Mumbai</title>
        <meta
          name="description"
          content="Kothari 1937. A new expression of our house, at Silverene, 32 Altamount Road, Mumbai."
        />
      </Head>

      <LandingHeader activeView={activeView} onNavigate={handleNavigate} />

      <main>
        {activeView === 'home' ? (
          <div className="view" id="view-home">
            <HeroSection onNavigate={handleNavigate} />
            <StatementSection onNavigate={handleNavigate} />
            <StonesSection onSelectFilter={handleSelectStoneFromStones} />
            <RailSection glimpses={instagramGlimpses} />
            <HouseSection />
            <VisitSection />
          </div>
        ) : (
          <div className="view" id="view-jewellery">
            <JewelleryIntro />
            <JewelleryGrid pieces={allJewelleryPieces} />
          </div>
        )}
      </main>

      <LandingFooter onNavigate={handleNavigate} />
    </div>
  );
}
