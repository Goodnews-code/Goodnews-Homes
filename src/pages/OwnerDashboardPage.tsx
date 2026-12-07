import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Check, Gavel, Lock, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { VerificationStepper } from '../components/owner/VerificationStepper';
import { PropertyUploadWizard } from '../components/owner/PropertyUploadWizard';
import { formatNaira, timeAgo } from '../utils/format';

export const OwnerDashboardPage: React.FC = () => {
  const { user, openAuthModal, getProfileById } = useAuth();
  const { properties, bids, isOwnerVerified, updateBidStatus } = useMarketplace();

  if (!user) {
    return (
      <div className="container py-5">
        <div className="surface-card p-5 text-center mx-auto" style={{ maxWidth: 560 }}>
          <Lock size={36} className="text-sky-primary mb-3" />
          <h3 className="fw-bold mb-2">Owner Studio</h3>
          <p className="text-muted mb-4">
            Sign in or create a Property Owner account to upload your C of O and Survey Plan, get
            verified, and publish your houses with zero agent fees.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('Sign in or choose a Demo Owner account to access Owner Studio.')}
            className="btn btn-sky px-4"
          >
            Sign In / Switch to Owner Demo
          </button>
        </div>
      </div>
    );
  }

  const verified = isOwnerVerified(user.id);
  const myProperties = properties.filter((p) => p.owner_id === user.id);
  const myPropertyIds = new Set(myProperties.map((p) => p.id));
  const incomingBids = bids.filter((b) => myPropertyIds.has(b.property_id));

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="fw-bold font-display mb-1">Owner Studio</h2>
          <p className="text-muted small mb-0">
            Manage your C of O &amp; Survey verification, property listings, and direct buyer bids.
          </p>
        </div>
        <div className="d-flex gap-2">
          <div className="bg-white border border-sky-soft rounded-4 px-3 py-2 text-center">
            <div className="small text-muted">My Listings</div>
            <div className="fw-bold fs-5 text-sky-primary">{myProperties.length}</div>
          </div>
          <div className="bg-white border border-sky-soft rounded-4 px-3 py-2 text-center">
            <div className="small text-muted">Incoming Bids</div>
            <div className="fw-bold fs-5 text-dark">{incomingBids.length}</div>
          </div>
        </div>
      </div>

      {/* Step 1: Verification Stepper */}
      <VerificationStepper />

      {/* Step 2: Property Uploader (Unlocked only when verified) */}
      {verified ? (
        <PropertyUploadWizard />
      ) : (
        <div className="surface-card p-4 mb-4 bg-sky-soft border-sky-soft text-center">
          <Building2 size={28} className="text-sky-primary mb-2" />
          <h6 className="fw-bold mb-1">Property Uploader Locked</h6>
          <p className="small text-muted mb-0">
            Once your C of O and Survey Plan are approved in the Verification Desk, you can upload
            unlimited house photos and details here.
          </p>
        </div>
      )}

      {/* Step 3: Incoming Bids Manager */}
      <div className="surface-card p-4">
        <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
          <Gavel size={20} className="text-sky-primary" />
          Incoming Direct Bids ({incomingBids.length})
        </h5>

        {incomingBids.length === 0 ? (
          <p className="small text-muted mb-0">
            No bids received on your properties yet.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light small">
                <tr>
                  <th>Property</th>
                  <th>Bidder</th>
                  <th>Offer / Annum</th>
                  <th>Move-In</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody className="small">
                {incomingBids.map((bid) => {
                  const prop = myProperties.find((p) => p.id === bid.property_id);
                  const bidder = getProfileById(bid.bidder_id);
                  return (
                    <tr key={bid.id}>
                      <td>
                        <Link
                          to={`/properties/${bid.property_id}`}
                          className="fw-semibold text-decoration-none text-dark"
                        >
                          {prop?.title}
                        </Link>
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                          {timeAgo(bid.created_at)}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={bidder?.avatar_url}
                            alt={bidder?.full_name}
                            className="rounded-circle object-fit-cover"
                            width={28}
                            height={28}
                          />
                          <div>
                            <div className="fw-semibold">{bidder?.full_name}</div>
                            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                              {bid.status === 'accepted' ? bidder?.phone : 'Phone unlocks on accept'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="fw-bold text-sky-primary">
                        {formatNaira(bid.bid_amount_per_annum)}
                      </td>
                      <td>{bid.proposed_move_in}</td>
                      <td style={{ maxWidth: 220 }}>{bid.message}</td>
                      <td>
                        <span
                          className={`badge rounded-pill ${
                            bid.status === 'accepted'
                              ? 'bg-success'
                              : bid.status === 'declined'
                              ? 'bg-danger'
                              : 'bg-warning text-dark'
                          }`}
                        >
                          {bid.status}
                        </span>
                      </td>
                      <td className="text-end">
                        {bid.status === 'pending' && (
                          <div className="d-inline-flex gap-1">
                            <button
                              type="button"
                              onClick={() => updateBidStatus(bid.id, 'accepted')}
                              className="btn btn-sm btn-success rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1"
                            >
                              <Check size={14} /> Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => updateBidStatus(bid.id, 'declined')}
                              className="btn btn-sm btn-outline-danger rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1"
                            >
                              <X size={14} /> Decline
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
