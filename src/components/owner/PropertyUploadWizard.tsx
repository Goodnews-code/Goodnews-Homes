import React, { useState } from 'react';
import { Camera, Droplets, PlusCircle, Route, Trash2, Zap } from 'lucide-react';
import { PropertyImage, PropertyType, RoadCondition } from '../../types/database';
import { useMarketplace } from '../../context/MarketplaceContext';

const SAMPLE_PRESET_IMAGES = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1000&q=80',
];

export const PropertyUploadWizard: React.FC = () => {
  const { addProperty } = useMarketplace();

  const [title, setTitle] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('Duplex');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Lagos');
  const [pricePerAnnum, setPricePerAnnum] = useState('4500000');
  const [cautionDeposit, setCautionDeposit] = useState('300000');
  const [bedrooms, setBedrooms] = useState('3');
  const [bathrooms, setBathrooms] = useState('3');
  const [powerSupply, setPowerSupply] = useState('20 hrs/day Band A + Solar');
  const [powerHours, setPowerHours] = useState('20');
  const [hasSolar, setHasSolar] = useState(true);
  const [waterSupply, setWaterSupply] = useState('Treated Borehole + 5,000L Tank');
  const [distanceToRoad, setDistanceToRoad] = useState('90');
  const [roadCondition, setRoadCondition] = useState<RoadCondition>('Paved');
  const [hasParking, setHasParking] = useState(true);
  const [isGated, setIsGated] = useState(true);
  const [description, setDescription] = useState('');

  const [images, setImages] = useState<Omit<PropertyImage, 'id' | 'property_id'>[]>([
    {
      image_url: SAMPLE_PRESET_IMAGES[0],
      caption: 'Front Exterior View',
      category: 'Exterior',
      is_cover: true,
      display_order: 1,
    },
  ]);

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [
            ...prev,
            {
              image_url: reader.result as string,
              caption: file.name,
              category: 'Living Room',
              is_cover: prev.length === 0,
              display_order: prev.length + 1,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const addPresetImage = (url: string) => {
    setImages((prev) => [
      ...prev,
      {
        image_url: url,
        caption: 'Interior Photo',
        category: 'Living Room',
        is_cover: prev.length === 0,
        display_order: prev.length + 1,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addProperty({
      title,
      description,
      property_type: propertyType,
      address,
      city,
      state,
      price_per_annum: Number(pricePerAnnum),
      caution_deposit: Number(cautionDeposit),
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      power_supply: powerSupply,
      power_hours_per_day: Number(powerHours),
      has_solar_backup: hasSolar,
      water_supply: waterSupply,
      distance_to_road_meters: Number(distanceToRoad),
      road_condition: roadCondition,
      has_parking: hasParking,
      is_gated_security: isGated,
      images: images.map((img, i) => ({
        ...img,
        id: `temp-${i}`,
        property_id: 'temp',
      })),
    });

    if (created) {
      setTitle('');
      setAddress('');
      setCity('');
      setDescription('');
    }
  };

  return (
    <div className="surface-card p-4 mb-4">
      <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
        <PlusCircle size={20} className="text-sky-primary" />
        Publish New Verified Property
      </h5>
      <p className="small text-muted mb-4">
        Record full housing, utility, road accessibility, and annual pricing details so seekers can
        evaluate and bid directly.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-8">
            <label className="form-label small fw-bold">Property Headline</label>
            <input
              type="text"
              className="form-control rounded-3"
              placeholder="e.g. Modern 3-Bedroom Duplex with 24h Power & Borehole"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-bold">Property Type</label>
            <select
              className="form-select rounded-3"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyType)}
            >
              <option value="Duplex">Duplex</option>
              <option value="Flat">Flat</option>
              <option value="Terrace">Terrace</option>
              <option value="Bungalow">Bungalow</option>
              <option value="Self-Contain">Self-Contain</option>
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-bold">Street Address</label>
            <input
              type="text"
              className="form-control rounded-3"
              placeholder="e.g. 12 Admiralty Road"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-bold">City / Area</label>
            <input
              type="text"
              className="form-control rounded-3"
              placeholder="e.g. Lekki"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-bold">State</label>
            <input
              type="text"
              className="form-control rounded-3"
              value={state}
              onChange={(e) => setState(e.target.value)}
              required
            />
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-bold">Price Per Annum (₦)</label>
            <input
              type="number"
              className="form-control rounded-3 fw-bold"
              value={pricePerAnnum}
              onChange={(e) => setPricePerAnnum(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-bold">Caution Deposit (₦)</label>
            <input
              type="number"
              className="form-control rounded-3"
              value={cautionDeposit}
              onChange={(e) => setCautionDeposit(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-bold">Bedrooms</label>
            <input
              type="number"
              className="form-control rounded-3"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              min={1}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-bold">Bathrooms</label>
            <input
              type="number"
              className="form-control rounded-3"
              value={bathrooms}
              onChange={(e) => setBathrooms(e.target.value)}
              min={1}
              required
            />
          </div>

          {/* Utilities Section */}
          <div className="col-12">
            <div className="p-3 rounded-4 bg-sky-soft border border-sky-soft">
              <div className="small fw-bold text-sky-primary mb-2">
                Infrastructure &amp; Accessibility Details
              </div>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold d-flex align-items-center gap-1">
                    <Zap size={14} className="text-warning" /> Lighting / Power Supply
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm rounded-3"
                    value={powerSupply}
                    onChange={(e) => setPowerSupply(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold">Hours / Day</label>
                  <input
                    type="number"
                    className="form-control form-control-sm rounded-3"
                    value={powerHours}
                    onChange={(e) => setPowerHours(e.target.value)}
                    min={1}
                    max={24}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold d-flex align-items-center gap-1">
                    <Droplets size={14} className="text-sky-primary" /> Water Supply
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm rounded-3"
                    value={waterSupply}
                    onChange={(e) => setWaterSupply(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold d-flex align-items-center gap-1">
                    <Route size={14} /> Distance to Main Road (meters)
                  </label>
                  <input
                    type="number"
                    className="form-control form-control-sm rounded-3"
                    value={distanceToRoad}
                    onChange={(e) => setDistanceToRoad(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Road Condition</label>
                  <select
                    className="form-select form-select-sm rounded-3"
                    value={roadCondition}
                    onChange={(e) => setRoadCondition(e.target.value as RoadCondition)}
                  >
                    <option value="Paved">Paved / Tarred</option>
                    <option value="Graded">Graded</option>
                    <option value="Untarred">Untarred</option>
                  </select>
                </div>
                <div className="col-md-4 d-flex align-items-end gap-3">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={hasSolar}
                      onChange={(e) => setHasSolar(e.target.checked)}
                      id="solarCheck"
                    />
                    <label className="form-check-label small" htmlFor="solarCheck">
                      Solar Backup
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={hasParking}
                      onChange={(e) => setHasParking(e.target.checked)}
                      id="parkCheck"
                    />
                    <label className="form-check-label small" htmlFor="parkCheck">
                      Parking
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={isGated}
                      onChange={(e) => setIsGated(e.target.checked)}
                      id="gatedCheck"
                    />
                    <label className="form-check-label small" htmlFor="gatedCheck">
                      Gated Security
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12">
            <label className="form-label small fw-bold">Full Description</label>
            <textarea
              className="form-control rounded-3"
              rows={3}
              placeholder="Describe rooms, compound, neighborhood landmarks, and inspection availability..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Photo Uploader */}
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <label className="form-label small fw-bold mb-0 d-flex align-items-center gap-1">
                <Camera size={16} className="text-sky-primary" /> Property Photos ({images.length})
              </label>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => addPresetImage(SAMPLE_PRESET_IMAGES[images.length % 3])}
                  className="btn btn-sm btn-sky-outline py-1"
                >
                  + Add Sample Photo
                </button>
                <label className="btn btn-sm btn-sky py-1 mb-0 cursor-pointer">
                  Upload Photos
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="d-none"
                    onChange={handleLocalImageUpload}
                  />
                </label>
              </div>
            </div>

            <div className="row g-2">
              {images.map((img, idx) => (
                <div key={idx} className="col-6 col-md-3">
                  <div className="position-relative rounded-3 overflow-hidden border">
                    <img
                      src={img.image_url}
                      alt={img.caption}
                      className="w-100 object-fit-cover"
                      style={{ height: 110 }}
                    />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="btn btn-sm btn-danger rounded-circle p-1 position-absolute top-0 end-0 m-1"
                      aria-label="Remove image"
                    >
                      <Trash2 size={12} />
                    </button>
                    {idx === 0 && (
                      <span className="badge bg-primary position-absolute bottom-0 start-0 m-1">
                        Cover
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-12 text-end">
            <button type="submit" className="btn btn-sky px-4 py-2">
              Publish Property Live
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
