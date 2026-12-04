import React from 'react';
import { getStonesText, PieceItem } from './data';

interface JewelleryGridProps {
  pieces: PieceItem[];
}

const MAX_VISIBLE_PIECES = 16;

export const JewelleryGrid: React.FC<JewelleryGridProps> = ({ pieces }) => {
  const visiblePieces = pieces.slice(0, MAX_VISIBLE_PIECES);
  const blurredPieces = pieces.slice(MAX_VISIBLE_PIECES);

  const renderPieceCard = (p: PieceItem, index: number, isBlurred = false) => {
    const stText = getStonesText(p.stones);
    const whatsappHref = `https://wa.me/919820515907?text=${encodeURIComponent(
      `Hi, I would like to schedule a visit to your store to take a closer look at this piece (${p.title}) and the rest of your collection`
    )}`;

    return (
      <article
        key={`${p.id}-${isBlurred ? 'blurred' : 'visible'}`}
        className={`piece${isBlurred ? ' piece-blurred' : ''}`}
        style={{ '--stagger': Math.min(index, 12) } as React.CSSProperties}
      >
        <div className="tile">
          {p.image_url ? (
            <img
              src={p.image_url}
              alt={isBlurred ? '' : `${p.title} in ${stText.toLowerCase()}`}
              className="im"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
              loading="lazy"
            />
          ) : (
            <span
              className={`im i-${p.id}`}
              role={isBlurred ? undefined : 'img'}
              aria-label={isBlurred ? undefined : `${p.title} in ${stText.toLowerCase()}`}
            />
          )}
        </div>
        <div className="piece-meta">
          <div>
            <p>{p.title}</p>
            <p>{stText || (p.formatted_price ? p.formatted_price : '')}</p>
          </div>
          {isBlurred ? (
            <span className="caps piece-enquire-static">Enquire</span>
          ) : (
            <a
              className="caps"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enquire about the ${p.title.toLowerCase()}`}
            >
              Enquire
            </a>
          )}
        </div>
      </article>
    );
  };

  return (
    <section
      className={`grid-sec${blurredPieces.length > 0 ? ' has-blurred' : ''}`}
      aria-label="Pieces"
    >
      <div className="grid wrap" id="grid">
        {visiblePieces.map((p, index) => renderPieceCard(p, index, false))}
      </div>

      {blurredPieces.length > 0 ? (
        <div className="grid-blurred-wrap wrap">
          <div className="grid grid-blurred" aria-hidden="true">
            {blurredPieces.slice(0, 8).map((p, index) => renderPieceCard(p, index, true))}
          </div>
          <div className="grid-blurred-fade" aria-hidden="true" />
          <div className="grid-blurred-overlay">
            <div className="grid-blurred-card">
              <span className="im i-mono-gold grid-blurred-mono" aria-hidden="true" />
              <p className="caps grid-blurred-eyebrow">
                Private Collection &nbsp;·&nbsp; +{blurredPieces.length}{' '}
                {blurredPieces.length === 1 ? 'Piece' : 'Pieces'}
              </p>
              <h3>
                Beyond <em>the curated view.</em>
              </h3>
              <p className="grid-blurred-copy">
                Every piece can be seen at Silverene, 32 Altamount Road.
              </p>
              <a
                href={`https://wa.me/919820515907?text=${encodeURIComponent(
                  'Hi, I would like to book an appointment to explore the rest of your private collection. Every piece can be seen at Silverene, 32 Altamount Road.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn grid-blurred-btn caps"
              >
                Book an appointment
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid-simple-cta wrap">
          <p className="grid-simple-copy">
            Every piece can be seen at Silverene, 32 Altamount Road.
          </p>
          <a
            href={`https://wa.me/919820515907?text=${encodeURIComponent(
              'Hi, I would like to book an appointment to visit the boutique. Every piece can be seen at Silverene, 32 Altamount Road.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn solid caps"
          >
            Book an appointment
          </a>
        </div>
      )}
    </section>
  );
};
