import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  Droplets,
  Lock,
  MapPin,
  Maximize2,
  Route,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { useAuth } from '../context/AuthContext';
import { BentoGallery } from '../components/property/BentoGallery';
import { StickyBidPanel } from '../components/bidding/StickyBidPanel';
import { formatNaira } from '../utils/format';

export const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { properties } = useMarketplace();
  const { getProfileById } = useAuth();

  const property = properties.find((p) => p.id === id);

  if (!property) {
    return (
      <div className="container py-5 text-center">
        <h3 className="fw-bold mb-2">Property Not Found</h3>
        <Link to="/" className="btn btn-sky btn-sm">
          Back to Explore
        </Link>
      </div>
    );
  }

  const owner = getProfileById(property.owner_id);
  const estimatedAgentSavings = Math.round(property.price_per_annum * 0.1);

  return (
    <div className="container py-4">
      <Link
        to="/"
        className="text-decoration-none text-sky-primary fw-semibold small d-inline-flex align-items-center gap-1 mb-3"
      >
        <ArrowLeft size={16} /> Back to all verified homes
      </Link>

      {/* Bento Photo Gallery */}
      <BentoGallery images={property.images} title={property.title} />

      <div className="row g-4 mt-2">
        {/* Left 65% Details Column */}
        <div className="col-lg-8">
          <div className="surface-card p-4 mb-4">
            <div className="d-flex flex-wrap gap-2 mb-2">
              <span className="verified-pill">
                <ShieldCheck size={14} /> C of O &amp; Survey Verified
              </span>
              <span className="badge rounded-pill bg-sky-badge px-3 py-1">
                {property.property_type}
              </span>
              <span className="badge rounded-pill bg-success bg-opacity-10 text-success px-3 py-1">
                0% Agent Commission
              </span>
            </div>

            <h2 className="fw-bold font-display mb-2">{property.title}</h2>
            <p className="text-muted d-flex align-items-center gap-1 mb-3">
              <MapPin size={16} className="text-sky-primary" />
              {property.address}, {property.city}, {property.state}
            </p>

            {/* Core Specs Strip */}
            <div className="row g-2 py-3 border-top border-bottom mb-3 text-center">
              <div className="col-3">
                <div className="small text-muted">Bedrooms</div>
                <div className="fw-bold d-flex align-items-center justify-content-center gap-1">
                  <BedDouble size={16} className="text-sky-primary" /> {property.bedrooms}
                </div>
              </div>
              <div className="col-3">
                <div className="small text-muted">Bathrooms</div>
                <div className="fw-bold d-flex align-items-center justify-content-center gap-1">
                  <Bath size={16} className="text-sky-primary" /> {property.bathrooms}
                </div>
              </div>
              <div className="col-3">
                <div className="small text-muted">Parking</div>
                <div className="fw-bold d-flex align-items-center justify-content-center gap-1">
                  <Car size={16} className="text-sky-primary" /> {property.has_parking ? 'Yes' : 'Street'}
                </div>
              </div>
              <div className="col-3">
                <div className="small text-muted">Size</div>
                <div className="fw-bold d-flex align-items-center justify-content-center gap-1">
                  <Maximize2 size={15} className="text-sky-primary" /> {property.size_sqm ?? 200} m²
                </div>
              </div>
            </div>

            <h6 className="fw-bold mb-2">About This Property</h6>
            <p className="text-secondary mb-0" style={{ lineHeight: 1.7 }}>
              {property.description}
            </p>
          </div>

          {/* Infrastructure & Livability Scorecard */}
          <div className="surface-card p-4 mb-4">
            <h5 className="fw-bold mb-3">Infrastructure &amp; Accessibility Scorecard</h5>
            <div className="row g-3">
              <div className="col-md-6">
                <div className="p-3 rounded-4 bg-sky-soft border border-sky-soft h-100">
                  <div className="d-flex align-items-center gap-2 fw-bold text-dark mb-1">
                    <Zap size={18} className="text-warning" /> Lighting &amp; Power Supply
                  </div>
                  <div className="fw-semibold text-sky-primary">{property.power_supply}</div>
                  <div className="small text-muted mt-1">
                    Average {property.power_hours_per_day} hours/day &bull;{' '}
                    {property.has_solar_backup ? 'Solar/Inverter Backup Included' : 'Grid + Generator'}
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded-4 bg-sky-soft border border-sky-soft h-100">
                  <div className="d-flex align-items-center gap-2 fw-bold text-dark mb-1">
                    <Droplets size={18} className="text-sky-primary" /> Water Supply
                  </div>
                  <div className="fw-semibold text-sky-primary">{property.water_supply}</div>
                  <div className="small text-muted mt-1">
                    Verified clean running water directly connected to the house.
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded-4 bg-sky-soft border border-sky-soft h-100">
                  <div className="d-flex align-items-center gap-2 fw-bold text-dark mb-1">
                    <Route size={18} className="text-secondary" /> Distance to Main Road
                  </div>
                  <div className="fw-semibold text-sky-primary">
                    {property.distance_to_road_meters} meters ({property.road_condition} Road)
                  </div>
                  <div className="small text-muted mt-1">
                    Approximately {Math.max(1, Math.round(property.distance_to_road_meters / 70))} min
                    walk to the main tarred road.
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded-4 bg-sky-soft border border-sky-soft h-100">
                  <div className="d-flex align-items-center gap-2 fw-bold text-dark mb-1">
                    <Lock size={18} className="text-success" /> Security &amp; Access
                  </div>
                  <div className="fw-semibold text-sky-primary">
                    {property.is_gated_security ? '24/7 Gated Estate Security' : 'Private Compound'}
                  </div>
                  <div className="small text-muted mt-1">
                    Direct landlord handover upon agreement.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Transparent Annual Breakdown & Verified Owner Card */}
          <div className="row g-4">
            <div className="col-md-6">
              <div className="surface-card p-4 h-100">
                <h6 className="fw-bold mb-3">Transparent Annual Breakdown</h6>
                <div className="d-flex justify-content-between small py-2 border-bottom">
                  <span className="text-muted">Annual Price / Rent</span>
                  <span className="fw-bold">{formatNaira(property.price_per_annum)}</span>
                </div>
                <div className="d-flex justify-content-between small py-2 border-bottom">
                  <span className="text-muted">Refundable Caution Deposit</span>
                  <span className="fw-semibold">{formatNaira(property.caution_deposit)}</span>
                </div>
                <div className="d-flex justify-content-between small py-2 border-bottom text-success fw-bold">
                  <span>Agent / Middleman Fee</span>
                  <span>₦0 (Save ~{formatNaira(estimatedAgentSavings)})</span>
                </div>
                <div className="d-flex justify-content-between pt-3 fw-bold">
                  <span>Total Direct Outlay</span>
                  <span className="text-sky-primary">
                    {formatNaira(property.price_per_annum + property.caution_deposit)}
                  </span>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="surface-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <h6 className="fw-bold mb-3">Verified Property Owner</h6>
                  {owner && (
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <img
                        src={owner.avatar_url}
                        alt={owner.full_name}
                        className="rounded-circle object-fit-cover"
                        width={56}
                        height={56}
                      />
                      <div>
                        <div className="fw-bold text-dark">{owner.full_name}</div>
                        <div className="small text-success fw-semibold d-flex align-items-center gap-1">
                          <ShieldCheck size={14} /> C of O &amp; Survey Verified
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="small text-muted bg-sky-soft p-2 rounded-3">
                  Direct phone &amp; inspection contact unlocks automatically once the owner
                  accepts your bid.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 35% Sticky Bidding Column */}
        <div className="col-lg-4">
          <StickyBidPanel property={property} />
        </div>
      </div>
    </div>
  );
};
