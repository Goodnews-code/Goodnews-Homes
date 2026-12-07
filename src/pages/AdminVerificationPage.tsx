import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  Building2,
  Check,
  FileText,
  Gavel,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { useAuth } from '../context/AuthContext';
import { formatNaira, timeAgo } from '../utils/format';

export const AdminVerificationPage: React.FC = () => {
  const { verifications, properties, bids, reviewVerification, updatePropertyStatus } =
    useMarketplace();
  const { user, profiles, getProfileById, openAuthModal } = useAuth();
  const [activeTab, setActiveTab] = useState<'verifications' | 'listings' | 'oversight'>(
    'verifications'
  );

  // Strict Role Guard: Only Admins can access the Regulation Console
  if (!user || user.role !== 'admin') {
    return (
      <div className="container py-5">
        <div className="surface-card p-5 text-center mx-auto" style={{ maxWidth: 540 }}>
          <Lock size={38} className="text-sky-primary mb-3" />
          <h3 className="fw-bold mb-2">Admin Regulation Console</h3>
          <p className="text-muted mb-4">
            Access to C of O &amp; Survey approvals, listing moderation, and user oversight is
            restricted to authorized platform administrators.
          </p>
          <button
            type="button"
            onClick={() =>
              openAuthModal('Sign in with an Admin account (or select the Admin Demo Persona).')
            }
            className="btn btn-sky px-4"
          >
            Sign In as Admin
          </button>
        </div>
      </div>
    );
  }

  const pendingCount = verifications.filter((v) => v.status === 'pending').length;
  const suspendedCount = properties.filter((p) => p.status === 'suspended').length;

  return (
    <div className="container py-4">
      {/* Header + KPI Summary */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold font-display mb-1 d-flex align-items-center gap-2">
            <ShieldCheck className="text-sky-primary" size={28} />
            Admin Regulation Console
          </h2>
          <p className="text-muted small mb-0">
            Verify C of O &amp; Survey Plans, moderate property listings, and oversee direct
            owner-to-seeker bidding.
          </p>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <div className="bg-white border border-sky-soft rounded-4 px-3 py-2 text-center">
            <div className="small text-muted">Pending Docs</div>
            <div className="fw-bold fs-5 text-warning">{pendingCount}</div>
          </div>
          <div className="bg-white border border-sky-soft rounded-4 px-3 py-2 text-center">
            <div className="small text-muted">Active Homes</div>
            <div className="fw-bold fs-5 text-sky-primary">
              {properties.length - suspendedCount}
            </div>
          </div>
          <div className="bg-white border border-sky-soft rounded-4 px-3 py-2 text-center">
            <div className="small text-muted">Total Users</div>
            <div className="fw-bold fs-5 text-dark">{profiles.length}</div>
          </div>
        </div>
      </div>

      {/* Regulation Tabs */}
      <div className="d-flex gap-2 flex-wrap mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('verifications')}
          className={`filter-pill d-inline-flex align-items-center gap-2 ${
            activeTab === 'verifications' ? 'active' : ''
          }`}
        >
          <ShieldCheck size={15} /> C of O &amp; Survey Queue ({verifications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('listings')}
          className={`filter-pill d-inline-flex align-items-center gap-2 ${
            activeTab === 'listings' ? 'active' : ''
          }`}
        >
          <Building2 size={15} /> Property Moderation ({properties.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('oversight')}
          className={`filter-pill d-inline-flex align-items-center gap-2 ${
            activeTab === 'oversight' ? 'active' : ''
          }`}
        >
          <Users size={15} /> Users &amp; Bid Oversight ({bids.length} bids)
        </button>
      </div>

      {/* Tab 1: C of O & Survey Verifications */}
      {activeTab === 'verifications' && (
        <div className="surface-card p-4">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light small">
                <tr>
                  <th>Property Owner</th>
                  <th>Gov ID / NIN</th>
                  <th>C of O Document</th>
                  <th>Survey Plan</th>
                  <th>Status</th>
                  <th className="text-end">Regulate</th>
                </tr>
              </thead>
              <tbody className="small">
                {verifications.map((ver) => {
                  const owner = getProfileById(ver.owner_id);
                  return (
                    <tr key={ver.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          {owner && (
                            <img
                              src={owner.avatar_url}
                              alt={owner.full_name}
                              className="rounded-circle object-fit-cover"
                              width={32}
                              height={32}
                            />
                          )}
                          <div>
                            <div className="fw-bold text-dark">
                              {owner?.full_name ?? ver.owner_id}
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                              {owner?.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="fw-semibold">{ver.gov_id_number}</td>
                      <td>
                        <span className="badge bg-sky-soft text-sky-primary border border-sky-soft d-inline-flex align-items-center gap-1">
                          <FileText size={13} /> {ver.c_of_o_filename ?? 'c-of-o.pdf'}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-sky-soft text-sky-primary border border-sky-soft d-inline-flex align-items-center gap-1">
                          <FileText size={13} /> {ver.survey_plan_filename ?? 'survey.pdf'}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge rounded-pill ${
                            ver.status === 'verified'
                              ? 'bg-success'
                              : ver.status === 'rejected'
                              ? 'bg-danger'
                              : 'bg-warning text-dark'
                          }`}
                        >
                          {ver.status}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          {ver.status !== 'verified' && (
                            <button
                              type="button"
                              onClick={() => reviewVerification(ver.id, 'verified')}
                              className="btn btn-sm btn-success rounded-pill px-3 d-inline-flex align-items-center gap-1"
                            >
                              <Check size={14} /> Approve
                            </button>
                          )}
                          {ver.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() =>
                                reviewVerification(
                                  ver.id,
                                  'rejected',
                                  'Document scan unclear; please re-upload.'
                                )
                              }
                              className="btn btn-sm btn-outline-danger rounded-pill px-2 d-inline-flex align-items-center gap-1"
                            >
                              <X size={14} /> Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Property Listing Moderation */}
      {activeTab === 'listings' && (
        <div className="surface-card p-4">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light small">
                <tr>
                  <th>Property</th>
                  <th>Owner</th>
                  <th>Price / Annum</th>
                  <th>Utilities</th>
                  <th>Status</th>
                  <th className="text-end">Moderation</th>
                </tr>
              </thead>
              <tbody className="small">
                {properties.map((prop) => {
                  const owner = getProfileById(prop.owner_id);
                  return (
                    <tr key={prop.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          {prop.images[0] && (
                            <img
                              src={prop.images[0].image_url}
                              alt={prop.title}
                              className="rounded-2 object-fit-cover"
                              width={48}
                              height={36}
                            />
                          )}
                          <div>
                            <Link
                              to={`/properties/${prop.id}`}
                              className="fw-bold text-dark text-decoration-none"
                            >
                              {prop.title}
                            </Link>
                            <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                              {prop.city}, {prop.state}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{owner?.full_name}</td>
                      <td className="fw-bold text-sky-primary">
                        {formatNaira(prop.price_per_annum)}
                      </td>
                      <td>
                        {prop.power_hours_per_day}h power • {prop.distance_to_road_meters}m road
                      </td>
                      <td>
                        <span
                          className={`badge rounded-pill ${
                            prop.status === 'suspended'
                              ? 'bg-danger'
                              : prop.status === 'under_offer'
                              ? 'bg-info text-dark'
                              : 'bg-success'
                          }`}
                        >
                          {prop.status}
                        </span>
                      </td>
                      <td className="text-end">
                        {prop.status === 'suspended' ? (
                          <button
                            type="button"
                            onClick={() => updatePropertyStatus(prop.id, 'available')}
                            className="btn btn-sm btn-outline-success rounded-pill px-3 d-inline-flex align-items-center gap-1"
                          >
                            <RotateCcw size={13} /> Restore
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updatePropertyStatus(prop.id, 'suspended')}
                            className="btn btn-sm btn-outline-danger rounded-pill px-3 d-inline-flex align-items-center gap-1"
                          >
                            <Ban size={13} /> Suspend
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Users & Bid Oversight */}
      {activeTab === 'oversight' && (
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="surface-card p-4 h-100">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <Users size={17} className="text-sky-primary" /> Registered Accounts ({profiles.length})
              </h6>
              <div className="d-flex flex-column gap-2" style={{ maxHeight: 380, overflowY: 'auto' }}>
                {profiles.map((p) => (
                  <div
                    key={p.id}
                    className="p-2 rounded-3 bg-sky-soft border border-sky-soft d-flex align-items-center justify-content-between"
                  >
                    <div className="d-flex align-items-center gap-2">
                      <img
                        src={p.avatar_url}
                        alt={p.full_name}
                        className="rounded-circle object-fit-cover"
                        width={30}
                        height={30}
                      />
                      <div className="lh-sm">
                        <div className="small fw-bold text-dark">{p.full_name}</div>
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                          {p.email}
                        </div>
                      </div>
                    </div>
                    <span className="badge bg-white text-sky-primary border border-sky-soft text-uppercase">
                      {p.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="surface-card p-4 h-100">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <Gavel size={17} className="text-sky-primary" /> Platform Bid Audit Log ({bids.length})
              </h6>
              <div className="d-flex flex-column gap-2" style={{ maxHeight: 380, overflowY: 'auto' }}>
                {bids.map((b) => {
                  const prop = properties.find((p) => p.id === b.property_id);
                  const bidder = getProfileById(b.bidder_id);
                  return (
                    <div
                      key={b.id}
                      className="p-2 rounded-3 bg-light border d-flex justify-content-between align-items-center"
                    >
                      <div className="overflow-hidden me-2">
                        <div className="small fw-bold text-truncate">{prop?.title}</div>
                        <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                          Bidder: <strong>{bidder?.full_name}</strong> &bull; {timeAgo(b.created_at)}
                        </div>
                      </div>
                      <div className="text-end flex-shrink-0">
                        <div className="small fw-bold text-sky-primary">
                          {formatNaira(b.bid_amount_per_annum)}
                        </div>
                        <span className="badge bg-secondary bg-opacity-25 text-dark">
                          {b.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="alert bg-sky-soft border border-sky-soft rounded-4 mt-4 d-flex align-items-center gap-2 small text-sky-primary mb-0">
        <ShieldAlert size={18} />
        Only accounts with <code>role = 'admin'</code> can see or operate this Regulation Console.
      </div>
    </div>
  );
};
