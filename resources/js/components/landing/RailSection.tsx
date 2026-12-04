import { Instagram } from 'lucide-react';
import React from 'react';

export interface InstagramGlimpseItem {
  id: number | string;
  image_url: string | null;
  caption?: string | null;
  instagram_url?: string | null;
}

interface RailSectionProps {
  glimpses?: InstagramGlimpseItem[];
}

const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/kothari1937official/';

const FALLBACK_INSTAGRAM_POSTS: InstagramGlimpseItem[] = [
  {
    id: 'ig-1',
    image_url: '/media/landing-page/expanded_3.jpg',
    caption: 'Emerald & diamond heritage suite — @kothari1937official',
    instagram_url: DEFAULT_INSTAGRAM_URL,
  },
  {
    id: 'ig-2',
    image_url: '/media/model-square/1.jpg',
    caption: 'Burmese rubies & old-cut diamonds in soft studio light',
    instagram_url: DEFAULT_INSTAGRAM_URL,
  },
  {
    id: 'ig-3',
    image_url: '/media/landing-page/expanded_4.jpg',
    caption: 'Fancy yellow & white diamond cascade suite',
    instagram_url: DEFAULT_INSTAGRAM_URL,
  },
  {
    id: 'ig-4',
    image_url: '/media/model-square/2.jpg',
    caption: 'Carved Zambian emeralds & brilliant drops',
    instagram_url: DEFAULT_INSTAGRAM_URL,
  },
  {
    id: 'ig-5',
    image_url: '/media/landing-page/contact.JPG',
    caption: 'Seen best in the hand · Silverene, 32 Altamount Road',
    instagram_url: DEFAULT_INSTAGRAM_URL,
  },
  {
    id: 'ig-6',
    image_url: '/media/landing-page/expanded_1.jpg',
    caption: 'High jewellery ruby collar — crafted by hand in Mumbai',
    instagram_url: DEFAULT_INSTAGRAM_URL,
  },
];

export const RailSection: React.FC<RailSectionProps> = ({ glimpses }) => {
  const hasDynamicGlimpses = Boolean(glimpses && glimpses.length > 0);

  const displayItems = (hasDynamicGlimpses ? glimpses! : FALLBACK_INSTAGRAM_POSTS).map((item) => ({
    id: item.id,
    image_url: item.image_url,
    caption: item.caption || '',
    instagram_url: item.instagram_url || DEFAULT_INSTAGRAM_URL,
    alt: item.caption || 'Kothari 1937 on Instagram',
  }));

  return (
    <section className="rail-sec reveal" aria-label="Glimpses of our collection">
      <div className="rail-head reveal reveal-delay-1">
        <h2>
          Glimpses <em>of our collection</em>
        </h2>
        <a
          href={DEFAULT_INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="link caps rail-insta-link"
        >
          <Instagram className="size-3.5 inline-block mr-2 -mt-0.5" />
          @kothari1937official
        </a>
      </div>
      <div
        className="rail reveal reveal-delay-2"
        tabIndex={0}
        aria-label="Glimpses of our collection on Instagram, scrolls sideways"
      >
        {displayItems.map((item) => (
          <a
            key={item.id}
            href={item.instagram_url || DEFAULT_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rail-insta-card"
          >
            <div className="tile">
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.alt}
                  className="im"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                  loading="lazy"
                />
              )}
              <span className="rail-insta-badge" aria-hidden="true">
                <Instagram className="size-4" />
              </span>
            </div>
            {item.caption && <p>{item.caption}</p>}
          </a>
        ))}
      </div>
    </section>
  );
};
