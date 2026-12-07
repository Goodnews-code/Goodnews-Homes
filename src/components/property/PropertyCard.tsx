import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  Camera,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Gavel,
  MapPin,
  Route,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Property } from '../../types/database';
import { formatNaira } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const { getProfileById } = useAuth();
  const { getBidsForProperty } = useMarketplace();
  const [imgIdx, setImgIdx] = useState(0);

  const owner = getProfileById(property.owner_id);
  const bids = getBidsForProperty(property.id);
  const images = property.images;
  const currentImg = images[imgIdx] ?? images[0];

  const prevImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <Link to={`/properties/${property.id}`} className="text-decoration-none text-reset">
      <article className="property-card">
        <div className="property-card-media">
          {currentImg && <img src={currentImg.image_url} alt={property.title} loading="lazy" />}

          {/* Top Badges */}
          <div className="position-absolute top-0 start-0 end-0 p-2 d-flex justify-content-between align-items-start">
            <span className="verified-pill shadow-sm">
              <ShieldCheck size={13} /> C of O Verified
            </span>
            <span className="glass-badge d-inline-flex align-items-center gap-1">
              <Camera size={12} /> {images.length}
            </span>
          </div>

          {/* Mini Carousel Controls */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                className="carousel-mini-btn prev"
                onClick={prevImg}
                aria-label="Previous photo"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="carousel-mini-btn next"
                onClick={nextImg}
                aria-label="Next photo"
              >
                <ChevronRight size={16} />
              </button>
              <div className="carousel-dots">
                {images.map((img, i) => (
                  <span
                    key={img.id}
                    className={`carousel-dot ${i === imgIdx ? 'active' : ''}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="p-3 d-flex flex-column flex-grow-1">
          {/* Price & Direct Fee Tag */}
          <div className="d-flex justify-content-between align-items-baseline mb-1">
            <div>
              <span className="fs-5 fw-bold font-display text-sky-primary">
                {formatNaira(property.price_per_annum)}
              </span>
              <span className="text-muted small"> / annum</span>
            </div>
            <span className="badge rounded-pill bg-sky-badge fw-semibold" style={{ fontSize: '0.7rem' }}>
              0% Agent Fee
            </span>
          </div>

          <h6 className="fw-bold text-dark mb-1 text-truncate" title={property.title}>
            {property.title}
          </h6>

          <div className="small text-muted d-flex align-items-center gap-1 mb-3">
            <MapPin size={14} className="text-sky-primary flex-shrink-0" />
            <span className="text-truncate">
              {property.city}, {property.state}
            </span>
          </div>

          {/* Infrastructure Chips */}
          <div className="d-flex flex-wrap gap-1 mb-3">
            <span className="utility-chip" title="Power & Lighting">
              <Zap size={13} className="text-warning" /> {property.power_hours_per_day}h/day
            </span>
            <span className="utility-chip" title="Water Supply">
              <Droplets size={13} className="text-sky-primary" /> Water
            </span>
            <span className="utility-chip" title="Distance to Main Road">
              <Route size={13} className="text-secondary" /> {property.distance_to_road_meters}m road
            </span>
            <span className="utility-chip" title="Bedrooms">
              <BedDouble size={13} className="text-secondary" /> {property.bedrooms} Bed
            </span>
          </div>

          {/* Footer: Owner + Bid Activity */}
          <div className="mt-auto pt-2 border-top d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2 overflow-hidden">
              {owner && (
                <>
                  <img
                    src={owner.avatar_url}
                    alt={owner.full_name}
                    className="rounded-circle object-fit-cover flex-shrink-0"
                    width={24}
                    height={24}
                  />
                  <span className="small text-secondary fw-medium text-truncate">
                    {owner.full_name}
                  </span>
                </>
              )}
            </div>
            <span className="small fw-semibold text-sky-primary d-inline-flex align-items-center gap-1 flex-shrink-0">
              <Gavel size={13} /> {bids.length} {bids.length === 1 ? 'bid' : 'bids'}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
};
