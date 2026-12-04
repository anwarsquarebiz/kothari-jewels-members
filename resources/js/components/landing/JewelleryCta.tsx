import React from 'react';

interface JewelleryCtaProps {
  onNavigate: (target: string) => void;
}

export const JewelleryCta: React.FC<JewelleryCtaProps> = ({ onNavigate }) => {
  return (
    <section className="j-cta reveal" aria-label="Appointments">
      <div className="wrap">
        <h2>
          Seen best <em>in the hand.</em>
        </h2>
        <div className="reveal reveal-delay-1" style={{ flex: '0 1 440px' }}>
          <p>Every piece can be seen at Silverene, 32 Altamount Road.</p>
          <div className="btns caps" style={{ margin: 0 }}>
            <a
              href={`https://wa.me/919820515907?text=${encodeURIComponent(
                'Hi, I would like to book an appointment to visit the boutique. Every piece can be seen at Silverene, 32 Altamount Road.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn solid"
            >
              Book an appointment
            </a>
            <a
              href="#visit"
              className="btn"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#visit');
              }}
            >
              The boutique
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

