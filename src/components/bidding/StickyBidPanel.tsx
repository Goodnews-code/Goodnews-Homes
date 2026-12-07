import React, { useState } from 'react';
import { Calendar, CheckCircle2, Gavel, Lock, Phone, Send, ShieldCheck } from 'lucide-react';
import { Property } from '../../types/database';
import { formatNaira, timeAgo } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';

interface StickyBidPanelProps {
  property: Property;
}

export const StickyBidPanel: React.FC<StickyBidPanelProps> = ({ property }) => {
  const { user, openAuthModal, getProfileById } = useAuth();
  const { getBidsForProperty, placeBid } = useMarketplace();

  const propertyBids = getBidsForProperty(property.id);
  const highestBid = propertyBids[0]?.bid_amount_per_annum ?? 0;
  const owner = getProfileById(property.owner_id);

  const [bidAmount, setBidAmount] = useState<string>(String(property.price_per_annum));
  const [moveInDate, setMoveInDate] = useState<string>('2027-01-15');
  const [message, setMessage] = useState<string>('');

  const userAcceptedBid = user
    ? propertyBids.find((b) => b.bidder_id === user.id && b.status === 'accepted')
    : undefined;

  const isOwner = user?.id === property.owner_id;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericBid = Number(bidAmount);
    if (!numericBid || numericBid <= 0) return;
    const ok = placeBid({
      property_id: property.id,
      bid_amount_per_annum: numericBid,
      proposed_move_in: moveInDate,
      message: message || 'Interested in proceeding with direct owner lease after inspection.',
    });
    if (ok) {
      setMessage('');
    }
  };

  return (
    <div className="sticky-bid-card">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <div className="small text-muted fw-semibold text-uppercase">Asking Price</div>
          <div className="fs-3 fw-bold font-display text-sky-primary lh-1 mt-1">
            {formatNaira(property.price_per_annum)}
          </div>
          <div className="small text-muted">per annum • 0% agent fee</div>
        </div>
        <span className="badge bg-sky-soft text-sky-primary border border-sky-soft rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2">
          <span className="live-dot" /> Live Bidding
        </span>
      </div>

      {/* Live Bid Metrics */}
      <div className="row g-2 mb-3">
        <div className="col-6">
          <div className="bg-sky-soft rounded-3 p-2 text-center border border-sky-soft">
            <div className="small text-muted">Active Bids</div>
            <div className="fw-bold fs-5 text-dark">{propertyBids.length}</div>
          </div>
        </div>
        <div className="col-6">
          <div className="bg-sky-soft rounded-3 p-2 text-center border border-sky-soft">
            <div className="small text-muted">Highest Offer</div>
            <div className="fw-bold fs-6 text-sky-primary mt-1">
              {highestBid > 0 ? formatNaira(highestBid) : 'Be first!'}
            </div>
          </div>
        </div>
      </div>

      {/* Accepted Bid Contact Reveal */}
      {userAcceptedBid && owner && (
        <div className="alert bg-success bg-opacity-10 border border-success rounded-4 p-3 mb-3">
          <div className="fw-bold text-success d-flex align-items-center gap-1 mb-1">
            <CheckCircle2 size={17} /> Your Bid Was Accepted!
          </div>
          <p className="small text-dark mb-2">
            Connect directly with <strong>{owner.full_name}</strong> to schedule inspection and
            finalize—zero agent commission.
          </p>
          <div className="d-flex align-items-center gap-2 small fw-bold text-dark">
            <Phone size={14} className="text-success" /> {owner.phone}
          </div>
        </div>
      )}

      {/* Guest Gate vs Authenticated Bid Form */}
      {!user ? (
        <div className="bg-sky-soft rounded-4 p-3 text-center border border-sky-soft mb-3">
          <Lock size={26} className="text-sky-primary mb-2" />
          <h6 className="fw-bold text-dark mb-1">Account Required to Bid</h6>
          <p className="small text-secondary mb-3">
            You can browse all houses freely, but placing a bid requires a verified SkyKey account
            so property owners know you are a genuine buyer or tenant.
          </p>
          <button
            type="button"
            onClick={() =>
              openAuthModal('Create a free account or sign in to submit your bid directly to the owner.')
            }
            className="btn btn-sky w-100 py-2 d-flex align-items-center justify-content-center gap-2"
          >
            <Gavel size={17} />
            Sign In / Create Account to Bid
          </button>
        </div>
      ) : isOwner ? (
        <div className="alert bg-sky-soft border border-sky-soft rounded-4 small text-sky-primary fw-semibold mb-3">
          You are the verified owner of this property. Manage incoming bids in your Owner Studio.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mb-3">
          <label className="form-label small fw-bold text-dark mb-1">
            Your Offer (₦ per annum)
          </label>
          <input
            type="number"
            className="form-control rounded-3 fw-bold mb-2"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            min={100000}
            step={50000}
            required
          />
          <div className="d-flex gap-1 mb-3 flex-wrap">
            {[0.95, 1, 1.05].map((mult) => {
              const val = Math.round(property.price_per_annum * mult);
              return (
                <button
                  key={mult}
                  type="button"
                  onClick={() => setBidAmount(String(val))}
                  className="btn btn-sm btn-light border rounded-pill px-2 py-1"
                  style={{ fontSize: '0.73rem' }}
                >
                  {mult === 1 ? 'Asking' : mult < 1 ? '-5%' : '+5%'} ({formatNaira(val)})
                </button>
              );
            })}
          </div>

          <label className="form-label small fw-bold text-dark mb-1 d-flex align-items-center gap-1">
            <Calendar size={14} className="text-sky-primary" /> Proposed Move-in Date
          </label>
          <input
            type="date"
            className="form-control rounded-3 mb-2"
            value={moveInDate}
            onChange={(e) => setMoveInDate(e.target.value)}
            required
          />

          <label className="form-label small fw-bold text-dark mb-1">
            Direct Note to Owner
          </label>
          <textarea
            className="form-control rounded-3 mb-3"
            rows={2}
            placeholder="Introduce yourself, preferred inspection day, or lease duration..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <button
            type="submit"
            className="btn btn-sky w-100 py-2 d-flex align-items-center justify-content-center gap-2"
          >
            <Send size={16} /> Submit Direct Bid
          </button>
        </form>
      )}

      {/* Recent Anonymized / Live Bid Activity */}
      <div className="border-top pt-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="small fw-bold text-dark">Recent Bid Activity</span>
          <span className="small text-muted d-inline-flex align-items-center gap-1">
            <ShieldCheck size={13} className="text-success" /> Direct Offers
          </span>
        </div>

        {propertyBids.length === 0 ? (
          <p className="small text-muted mb-0">No bids yet. Be the first to make a direct offer.</p>
        ) : (
          <div className="d-flex flex-column gap-2" style={{ maxHeight: 220, overflowY: 'auto' }}>
            {propertyBids.slice(0, 5).map((bid) => {
              const bidder = getProfileById(bid.bidder_id);
              const isMine = user?.id === bid.bidder_id;
              return (
                <div
                  key={bid.id}
                  className="p-2 rounded-3 bg-light d-flex justify-content-between align-items-center"
                >
                  <div className="d-flex align-items-center gap-2 overflow-hidden">
                    <img
                      src={bidder?.avatar_url}
                      alt="Bidder"
                      className="rounded-circle object-fit-cover"
                      width={26}
                      height={26}
                    />
                    <div className="lh-sm text-truncate">
                      <div className="small fw-semibold text-dark">
                        {isMine ? 'You' : bidder?.full_name ?? 'Verified Seeker'}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                        {timeAgo(bid.created_at)}
                      </div>
                    </div>
                  </div>
                  <div className="text-end flex-shrink-0">
                    <div className="small fw-bold text-sky-primary">
                      {formatNaira(bid.bid_amount_per_annum)}
                    </div>
                    <span
                      className={`badge rounded-pill ${
                        bid.status === 'accepted'
                          ? 'bg-success'
                          : bid.status === 'declined'
                          ? 'bg-danger'
                          : 'bg-secondary bg-opacity-25 text-dark'
                      }`}
                      style={{ fontSize: '0.65rem' }}
                    >
                      {bid.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
