import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Building2, Gavel, Home, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';

export const Navbar: React.FC = () => {
  const { user, openAuthModal, signOut } = useAuth();
  const { bids, verifications } = useMarketplace();

  const myBidsCount = user ? bids.filter((b) => b.bidder_id === user.id).length : 0;
  const pendingVerifications = verifications.filter((v) => v.status === 'pending').length;

  return (
    <nav className="navbar navbar-expand-lg sticky-top sky-navbar py-2">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold" to="/">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
            style={{
              width: 38,
              height: 38,
              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)',
            }}
          >
            <Home size={20} />
          </span>
          <span className="font-display fs-5 text-dark">
            SkyKey <span className="text-sky-primary">Direct</span>
          </span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#skyNavbar"
          aria-controls="skyNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="skyNavbar">
          <ul className="navbar-nav mx-auto gap-lg-2 align-items-lg-center my-2 my-lg-0">
            <li className="nav-item">
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `nav-link px-3 rounded-pill fw-semibold ${
                    isActive ? 'bg-sky-badge text-sky-primary' : 'text-secondary'
                  }`
                }
              >
                Explore Homes
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/owner/dashboard"
                className={({ isActive }) =>
                  `nav-link px-3 rounded-pill fw-semibold d-flex align-items-center gap-1 ${
                    isActive ? 'bg-sky-badge text-sky-primary' : 'text-secondary'
                  }`
                }
              >
                <Building2 size={16} />
                Owner Studio
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/my-bids"
                className={({ isActive }) =>
                  `nav-link px-3 rounded-pill fw-semibold d-flex align-items-center gap-1 ${
                    isActive ? 'bg-sky-badge text-sky-primary' : 'text-secondary'
                  }`
                }
              >
                <Gavel size={16} />
                My Bids
                {myBidsCount > 0 && (
                  <span className="badge rounded-pill bg-primary ms-1">{myBidsCount}</span>
                )}
              </NavLink>
            </li>
            {user?.role === 'admin' && (
              <li className="nav-item">
                <NavLink
                  to="/admin/verifications"
                  className={({ isActive }) =>
                    `nav-link px-3 rounded-pill fw-semibold d-flex align-items-center gap-1 ${
                      isActive ? 'bg-sky-badge text-sky-primary' : 'text-secondary'
                    }`
                  }
                >
                  <ShieldCheck size={16} />
                  Admin Console
                  {pendingVerifications > 0 && (
                    <span className="badge rounded-pill bg-warning text-dark ms-1">
                      {pendingVerifications}
                    </span>
                  )}
                </NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {user ? (
              <div className="d-flex align-items-center gap-2 bg-sky-soft px-3 py-1 rounded-pill border border-sky-soft">
                <img
                  src={user.avatar_url}
                  alt={user.full_name}
                  className="rounded-circle object-fit-cover"
                  width={30}
                  height={30}
                />
                <div className="lh-sm me-1">
                  <div className="small fw-bold text-dark">{user.full_name}</div>
                  <div className="text-uppercase text-sky-primary" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                    {user.role}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={signOut}
                  className="btn btn-sm btn-light rounded-circle p-1 border"
                  title="Sign out"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal()}
                  className="btn btn-sky-outline btn-sm px-3"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('Create a free account to bid or list verified properties.')}
                  className="btn btn-sky btn-sm px-3 d-flex align-items-center gap-1"
                >
                  <UserCheck size={15} />
                  Create Account
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
