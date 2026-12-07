import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Droplets,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { useAuth } from '../context/AuthContext';
import { PropertyCard } from '../components/property/PropertyCard';
import { PropertyType } from '../types/database';

export const HomePage: React.FC = () => {
  const { properties, bids, isOwnerVerified } = useMarketplace();
  const { profiles } = useAuth();

  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'All' | PropertyType>('All');
  const [minPower, setMinPower] = useState<number>(0);
  const [maxRoadDist, setMaxRoadDist] = useState<number>(1000);
  const [solarOnly, setSolarOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'power_desc'>('newest');

  const verifiedProperties = useMemo(
    () => properties.filter((p) => isOwnerVerified(p.owner_id) && p.status !== 'suspended'),
    [properties, isOwnerVerified]
  );

  const filtered = useMemo(() => {
    return verifiedProperties
      .filter((p) => {
        const matchesQuery =
          !query.trim() ||
          p.title.toLowerCase().includes(query.toLowerCase()) ||
          p.city.toLowerCase().includes(query.toLowerCase()) ||
          p.state.toLowerCase().includes(query.toLowerCase()) ||
          p.address.toLowerCase().includes(query.toLowerCase());
        const matchesType = selectedType === 'All' || p.property_type === selectedType;
        const matchesPower = p.power_hours_per_day >= minPower;
        const matchesRoad = p.distance_to_road_meters <= maxRoadDist;
        const matchesSolar = !solarOnly || p.has_solar_backup;
        return matchesQuery && matchesType && matchesPower && matchesRoad && matchesSolar;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price_per_annum - b.price_per_annum;
        if (sortBy === 'price_desc') return b.price_per_annum - a.price_per_annum;
        if (sortBy === 'power_desc') return b.power_hours_per_day - a.power_hours_per_day;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [verifiedProperties, query, selectedType, minPower, maxRoadDist, solarOnly, sortBy]);

  const ownerCount = profiles.filter((p) => p.role === 'owner').length;
  const heroImages = verifiedProperties.slice(0, 4).map((p) => p.images[0]?.image_url).filter(Boolean);

  return (
    <>
      {/* Sky-Blue Image-Rich Hero */}
      <section className="sky-hero">
        <div className="container position-relative">
          <div className="row align-items-center g-4">
            <div className="col-lg-6">
              <div className="d-inline-flex align-items-center gap-2 bg-white bg-opacity-20 px-3 py-1 rounded-pill small fw-semibold mb-3">
                <Sparkles size={15} /> Zero Agents • Verified C of O &amp; Survey Owners
              </div>
              <h1 className="display-5 fw-bold font-display mb-3">
                Find Verified Homes Direct From Property Owners
              </h1>
              <p className="lead opacity-90 mb-4" style={{ fontSize: '1.08rem' }}>
                Browse real house photos, power &amp; water ratings, exact road distance, and
                transparent annual pricing. Eliminate expensive agent commissions—create a free
                account only when you are ready to bid.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <div className="bg-white bg-opacity-15 rounded-4 px-3 py-2">
                  <div className="fw-bold fs-5">{verifiedProperties.length} Homes</div>
                  <div className="small opacity-75">C of O Verified</div>
                </div>
                <div className="bg-white bg-opacity-15 rounded-4 px-3 py-2">
                  <div className="fw-bold fs-5">{ownerCount} Landowners</div>
                  <div className="small opacity-75">Direct Contact</div>
                </div>
                <div className="bg-white bg-opacity-15 rounded-4 px-3 py-2">
                  <div className="fw-bold fs-5">{bids.length} Active Bids</div>
                  <div className="small opacity-75">0% Agent Fee</div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="hero-collage-grid">
                {heroImages.map((src, i) => (
                  <div key={i} className="hero-collage-card">
                    <img src={src} alt={`Featured verified home ${i + 1}`} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Search & Infrastructure Filter Dock */}
      <div className="container">
        <div className="hero-search-dock">
          <div className="row g-2 align-items-center">
            <div className="col-lg-5">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0 text-sky-primary">
                  <Search size={18} />
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Search city, area, or street (e.g. Lekki, Abuja, Ikeja)..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="col-sm-4 col-lg-2">
              <select
                className="form-select"
                value={minPower}
                onChange={(e) => setMinPower(Number(e.target.value))}
                aria-label="Minimum power supply"
              >
                <option value={0}>Any Power</option>
                <option value={18}>18h+ Light/day</option>
                <option value={20}>20h+ Light/day</option>
                <option value={24}>24h Uninterrupted</option>
              </select>
            </div>

            <div className="col-sm-4 col-lg-3">
              <select
                className="form-select"
                value={maxRoadDist}
                onChange={(e) => setMaxRoadDist(Number(e.target.value))}
                aria-label="Distance to main road"
              >
                <option value={1000}>Any Distance to Road</option>
                <option value={50}>≤ 50m to Main Road</option>
                <option value={100}>≤ 100m to Main Road</option>
                <option value={200}>≤ 200m to Main Road</option>
              </select>
            </div>

            <div className="col-sm-4 col-lg-2">
              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort listings"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="power_desc">Best Power Supply</option>
              </select>
            </div>
          </div>

          {/* Property Type & Infrastructure Pills */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3 pt-2 border-top">
            <div className="d-flex flex-wrap gap-2">
              {(['All', 'Duplex', 'Flat', 'Terrace', 'Bungalow', 'Self-Contain'] as const).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`filter-pill ${selectedType === type ? 'active' : ''}`}
                  >
                    {type}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() => setSolarOnly((prev) => !prev)}
              className={`filter-pill d-inline-flex align-items-center gap-1 ${
                solarOnly ? 'active' : ''
              }`}
            >
              <Zap size={14} /> Solar Backup Only
            </button>
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <section className="container py-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div>
            <h2 className="fw-bold font-display mb-1">Verified Direct-Owner Homes</h2>
            <p className="text-muted small mb-0">
              Showing {filtered.length} verified properties with full utility &amp; road details
            </p>
          </div>
          <div className="d-flex align-items-center gap-3 small text-muted">
            <span className="d-inline-flex align-items-center gap-1">
              <ShieldCheck size={15} className="text-success" /> C of O Checked
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <Droplets size={15} className="text-sky-primary" /> Water Rated
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <Route size={15} className="text-secondary" /> Road Measured
            </span>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="surface-card p-5 text-center">
            <h5 className="fw-bold mb-2">No homes match these exact filters</h5>
            <p className="text-muted small mb-3">
              Try relaxing your power hours or road distance filter to see more verified listings.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedType('All');
                setMinPower(0);
                setMaxRoadDist(1000);
                setSolarOnly(false);
              }}
              className="btn btn-sky btn-sm"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filtered.map((property) => (
              <div key={property.id} className="col-md-6 col-lg-4">
                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Zero-Agent Value Strip */}
      <section className="container pb-4">
        <div className="surface-card p-4 bg-sky-soft border-sky-soft">
          <div className="row g-4 align-items-center">
            <div className="col-md-4 d-flex align-items-start gap-3">
              <div className="p-2 rounded-3 bg-white text-sky-primary shadow-sm">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h6 className="fw-bold mb-1">C of O &amp; Survey Verified</h6>
                <p className="small text-muted mb-0">
                  Every landlord submits their Certificate of Occupancy and Survey Plan before
                  uploading a single house photo.
                </p>
              </div>
            </div>
            <div className="col-md-4 d-flex align-items-start gap-3">
              <div className="p-2 rounded-3 bg-white text-sky-primary shadow-sm">
                <Users size={24} />
              </div>
              <div>
                <h6 className="fw-bold mb-1">Zero Agent Commissions</h6>
                <p className="small text-muted mb-0">
                  Save 10%–20% in middleman fees. Bid directly with property owners and unlock
                  their direct phone number on acceptance.
                </p>
              </div>
            </div>
            <div className="col-md-4 d-flex align-items-start gap-3">
              <div className="p-2 rounded-3 bg-white text-sky-primary shadow-sm">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <h6 className="fw-bold mb-1">Full Infrastructure Transparency</h6>
                <p className="small text-muted mb-0">
                  Lighting hours, water treatment, and exact meters to the main road are recorded
                  upfront—no inspection surprises.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
