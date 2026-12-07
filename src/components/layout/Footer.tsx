import React from 'react';
import { Home, ShieldCheck } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-top border-sky-soft mt-5 py-4">
      <div className="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-2">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
            style={{ width: 32, height: 32, background: '#0ea5e9' }}
          >
            <Home size={16} />
          </span>
          <span className="fw-bold font-display text-dark">
            SkyKey <span className="text-sky-primary">Direct</span>
          </span>
          <span className="text-muted small ms-2">
            Direct-to-Owner Housing • 0% Agent Fees
          </span>
        </div>

        <div className="d-flex align-items-center gap-3 small text-muted">
          <span className="d-inline-flex align-items-center gap-1 text-success fw-semibold">
            <ShieldCheck size={15} /> C of O &amp; Survey Verified
          </span>
          <span>•</span>
          <span>
            Backend:{' '}
            <strong className="text-sky-primary">
              {isSupabaseConfigured ? 'Supabase Live' : 'Supabase-Ready (Demo Seed Active)'}
            </strong>
          </span>
        </div>
      </div>
    </footer>
  );
};
