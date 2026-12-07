import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Gavel, Lock, Mail, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { BidStatus } from '../types/database';
import { formatNaira, timeAgo } from '../utils/format';

export const SeekerBidsPage: React.FC = () => {
  const { user, openAuthModal, getProfileById } = useAuth();
  const { bids, properties, updateBidStatus } = useMarketplace();
  const [tab, setTab] = useState<'all' | BidStatus>('all');

  if (!user) {
    return (
      <div className="container py-5">
        <div className="surface-card p-5 text-center mx-auto" style={{ maxWidth: 540 }}>
          <Lock size={34} className="text-sky-primary mb-3" />
          <h3 className="fw-bold mb-2">Track Your House Bids</h3>
          <p className="text-muted mb-4">
            Sign in to view your submitted offers, live owner responses, and unlocked direct
            landlord contact details.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('Sign in to view your bids.')}
            className="btn btn-sky px-4"
          >
            Sign In / Create Account
          </button>
        </div>
      </div>
    );
  }

  const myBids = bids
    .filter((b) => b.bidder_id === user.id)
    .filter((b) => (tab === 'all' ? true : b.status === tab));

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="fw-bold font-display mb-1">My Bids &amp; Direct Connections</h2>
          <p className="text-muted small mb-0">
            Track your offers and connect directly with property owners once accepted.
          </p>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          {(['all', 'accepted', 'pending', 'declined'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setTab(status)}
              className={`filter-pill text-capitalize ${tab === status ? 'active' : ''}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {myBids.length === 0 ? (
        <div className="surface-card p-5 text-center">
          <Gavel size={32} className="text-sky-primary mb-2" />
          <h5 className="fw-bold mb-1">No bids in this category</h5>
          <p className="small text-muted mb-3">
            Explore verified direct-owner homes and place a bid to get started.
          </p>
          <Link to="/" className="btn btn-sky btn-sm">
            Explore Verified Homes
          </Link>
        </div>
      ) : (
        <div className="row g-3">
          {myBids.map((bid) => {
            const prop = properties.find((p) => p.id === bid.property_id);
            const owner = prop ? getProfileById(prop.owner_id) : undefined;
            return (
              <div key={bid.id} className="col-md-6">
                <div className="surface-card p-3 h-100 d-flex flex-column">
                  <div className="d-flex gap-3">
                    {prop?.images[0] && (
                      <img
                        src={prop.images[0].image_url}
                        alt={prop.title}
                        className="rounded-3 object-fit-cover flex-shrink-0"
                        width={110}
                        height={90}
                      />
                    )}
                    <div className="flex-grow-1 overflow-hidden">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <Link
                          to={`/properties/${bid.property_id}`}
                          className="fw-bold text-dark text-decoration-none text-truncate"
                        >
                          {prop?.title}
                        </Link>
                        <span
                          className={`badge rounded-pill ${
                            bid.status === 'accepted'
                              ? 'bg-success'
                              : bid.status === 'declined'
                              ? 'bg-danger'
                              : bid.status === 'withdrawn'
                              ? 'bg-secondary'
                              : 'bg-warning text-dark'
                          }`}
                        >
                          {bid.status}
                        </span>
                      </div>

                      <div className="small text-muted mb-1">
                        Offer: <strong className="text-sky-primary">{formatNaira(bid.bid_amount_per_annum)}</strong> / annum
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        Move-in: {bid.proposed_move_in} &bull; {timeAgo(bid.created_at)}
                      </div>
                    </div>
                  </div>

                  {bid.status === 'accepted' && owner && (
                    <div className="mt-3 p-3 rounded-3 bg-success bg-opacity-10 border border-success">
                      <div className="small fw-bold text-success d-flex align-items-center gap-1 mb-1">
                        <CheckCircle2 size={15} /> Direct Owner Contact Unlocked
                      </div>
                      <div className="small fw-semibold text-dark">{owner.full_name}</div>
                      <div className="d-flex flex-wrap gap-3 small text-dark mt-1">
                        <span className="d-inline-flex align-items-center gap-1">
                          <Phone size={13} className="text-success" /> {owner.phone}
                        </span>
                        <span className="d-inline-flex align-items-center gap-1">
                          <Mail size={13} className="text-success" /> {owner.email}
                        </span>
                      </div>
                    </div>
                  )}

                  {bid.status === 'pending' && (
                    <div className="mt-auto pt-2 text-end">
                      <button
                        type="button"
                        onClick={() => updateBidStatus(bid.id, 'withdrawn')}
                        className="btn btn-sm btn-outline-secondary rounded-pill"
                      >
                        Withdraw Bid
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
