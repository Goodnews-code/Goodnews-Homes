import React, { useState } from 'react';
import { ShieldCheck, Sparkles, UserPlus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/database';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authPromptMessage,
    closeAuthModal,
    signInDemo,
    registerAccount,
    signInWithEmail,
    profiles,
  } = useAuth();

  const [tab, setTab] = useState<'register' | 'login'>('register');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('seeker');
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const demoAccounts = [
    profiles.find((p) => p.id === 'seeker-1'),
    profiles.find((p) => p.id === 'owner-1'),
    profiles.find((p) => p.id === 'owner-5'),
    profiles.find((p) => p.id === 'admin-1'),
  ].filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (tab === 'register') {
      await registerAccount({ full_name: fullName, email, phone, password, role });
    } else {
      await signInWithEmail(email, password);
    }
    setLoading(false);
  };

  return (
    <div
      className="modal d-block"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', zIndex: 1055 }}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
          <div className="row g-0">
            {/* Left Sky-Blue Brand Panel */}
            <div
              className="col-md-5 p-4 text-white d-flex flex-column justify-content-between"
              style={{
                background: 'linear-gradient(155deg, #0369a1 0%, #0ea5e9 65%, #38bdf8 100%)',
              }}
            >
              <div>
                <div className="d-inline-flex align-items-center gap-1 bg-white bg-opacity-25 px-3 py-1 rounded-pill small fw-semibold mb-3">
                  <ShieldCheck size={15} /> Zero-Agent Direct Access
                </div>
                <h4 className="fw-bold mb-2">Connect Directly With Verified Owners</h4>
                <p className="small opacity-90 mb-4">
                  Browsing is always free. Create an account to place live bids, track responses, or
                  verify your C of O &amp; Survey Plan to list your property.
                </p>
              </div>

              <div>
                <div className="small fw-bold text-uppercase opacity-75 mb-2 d-flex align-items-center gap-1">
                  <Sparkles size={14} /> Instant Demo Personas
                </div>
                <div className="d-flex flex-column gap-2">
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc!.id}
                      type="button"
                      onClick={() => signInDemo(acc!.id)}
                      className="btn btn-sm btn-light text-start d-flex align-items-center gap-2 rounded-3 py-2 px-2 border-0"
                    >
                      <img
                        src={acc!.avatar_url}
                        alt={acc!.full_name}
                        className="rounded-circle object-fit-cover"
                        width={28}
                        height={28}
                      />
                      <div className="lh-sm overflow-hidden">
                        <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.78rem' }}>
                          {acc!.full_name}
                        </div>
                        <div className="text-sky-primary fw-semibold" style={{ fontSize: '0.68rem' }}>
                          {acc!.id === 'owner-1'
                            ? 'Verified Owner (C of O)'
                            : acc!.id === 'owner-5'
                            ? 'Pending Owner (Test Verification)'
                            : acc!.id === 'admin-1'
                            ? 'Admin (Approve Docs)'
                            : 'House Seeker (Bidder)'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Form Panel */}
            <div className="col-md-7 p-4 bg-white position-relative">
              <button
                type="button"
                onClick={closeAuthModal}
                className="btn btn-sm btn-light rounded-circle position-absolute top-0 end-0 m-3"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>

              {authPromptMessage && (
                <div className="alert bg-sky-soft border border-sky-soft text-sky-primary small py-2 px-3 rounded-3 mb-3 fw-medium">
                  {authPromptMessage}
                </div>
              )}

              <div className="btn-group w-100 mb-3 bg-light p-1 rounded-3">
                <button
                  type="button"
                  className={`btn btn-sm rounded-3 fw-semibold ${
                    tab === 'register' ? 'btn-sky' : 'btn-light text-secondary'
                  }`}
                  onClick={() => setTab('register')}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  className={`btn btn-sm rounded-3 fw-semibold ${
                    tab === 'login' ? 'btn-sky' : 'btn-light text-secondary'
                  }`}
                  onClick={() => setTab('login')}
                >
                  Sign In
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {tab === 'register' && (
                  <>
                    <div className="mb-2">
                      <label className="form-label small fw-semibold mb-1">I want to</label>
                      <div className="row g-2">
                        <div className="col-6">
                          <button
                            type="button"
                            onClick={() => setRole('seeker')}
                            className={`btn w-100 btn-sm py-2 rounded-3 fw-semibold border ${
                              role === 'seeker'
                                ? 'bg-sky-soft border-primary text-sky-primary'
                                : 'bg-white text-secondary'
                            }`}
                          >
                            Bid / Rent a House
                          </button>
                        </div>
                        <div className="col-6">
                          <button
                            type="button"
                            onClick={() => setRole('owner')}
                            className={`btn w-100 btn-sm py-2 rounded-3 fw-semibold border ${
                              role === 'owner'
                                ? 'bg-sky-soft border-primary text-sky-primary'
                                : 'bg-white text-secondary'
                            }`}
                          >
                            List My Property
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mb-2">
                      <label className="form-label small fw-semibold mb-1">Full Name</label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        placeholder="e.g. Chinedu Okafor"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-2">
                      <label className="form-label small fw-semibold mb-1">Phone Number</label>
                      <input
                        type="tel"
                        className="form-control rounded-3"
                        placeholder="+234 800 000 0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </>
                )}

                <div className="mb-2">
                  <label className="form-label small fw-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    className="form-control rounded-3"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold mb-1">Password</label>
                  <input
                    type="password"
                    className="form-control rounded-3"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-sky w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                >
                  <UserPlus size={17} />
                  {loading
                    ? 'Processing...'
                    : tab === 'register'
                    ? 'Create Free Account'
                    : 'Sign In'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
