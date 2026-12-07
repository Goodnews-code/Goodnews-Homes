import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, FileCheck2, ShieldCheck, UploadCloud } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';

export const VerificationStepper: React.FC = () => {
  const { user } = useAuth();
  const { getOwnerVerification, submitVerification } = useMarketplace();

  const existing = user ? getOwnerVerification(user.id) : undefined;

  const [govId, setGovId] = useState(existing?.gov_id_number ?? '');
  const [cOfOFile, setCOfOFile] = useState(existing?.c_of_o_filename ?? '');
  const [surveyFile, setSurveyFile] = useState(existing?.survey_plan_filename ?? '');

  if (!user) return null;

  const status = existing?.status ?? 'unverified';

  const handleFilePick = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (name: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) setter(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!govId || !cOfOFile || !surveyFile) return;
    submitVerification({
      gov_id_number: govId,
      c_of_o_filename: cOfOFile,
      survey_plan_filename: surveyFile,
    });
  };

  return (
    <div className="surface-card p-4 mb-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <div>
          <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <ShieldCheck className="text-sky-primary" size={22} />
            Owner Identity, C of O &amp; Survey Verification
          </h5>
          <p className="small text-muted mb-0">
            To protect seekers from fraud and middlemen, only verified title holders can upload
            property images and listings.
          </p>
        </div>

        {status === 'verified' && (
          <span className="verified-pill px-3 py-2 fs-6">
            <CheckCircle2 size={16} /> Verified Title Holder
          </span>
        )}
        {status === 'pending' && (
          <span className="badge bg-warning text-dark rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
            <Clock size={15} /> Pending Verification Desk Review
          </span>
        )}
        {status === 'rejected' && (
          <span className="badge bg-danger rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
            <AlertCircle size={15} /> Action Required — Re-upload
          </span>
        )}
      </div>

      {/* 3-Step Visual Progress */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="p-3 rounded-4 bg-sky-soft border border-sky-soft h-100 d-flex align-items-center gap-3">
            <div className="step-circle bg-primary text-white">1</div>
            <div>
              <div className="fw-bold small">Owner KYC Details</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                NIN / Gov ID &amp; Phone
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-3 rounded-4 bg-sky-soft border border-sky-soft h-100 d-flex align-items-center gap-3">
            <div
              className={`step-circle ${
                existing ? 'bg-primary text-white' : 'bg-white text-primary border border-primary'
              }`}
            >
              2
            </div>
            <div>
              <div className="fw-bold small">C of O &amp; Survey Plan</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                Encrypted Private Storage
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-3 rounded-4 bg-sky-soft border border-sky-soft h-100 d-flex align-items-center gap-3">
            <div
              className={`step-circle ${
                status === 'verified'
                  ? 'bg-success text-white'
                  : 'bg-white text-secondary border'
              }`}
            >
              3
            </div>
            <div>
              <div className="fw-bold small">Unlock Property Upload</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                {status === 'verified' ? 'Unlocked & Active' : 'Awaiting Approval'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {status === 'verified' ? (
        <div className="alert bg-success bg-opacity-10 border border-success rounded-4 d-flex flex-wrap justify-content-between align-items-center gap-2 mb-0">
          <div className="small text-dark">
            <strong>Documents on file:</strong> {existing?.c_of_o_filename} &bull;{' '}
            {existing?.survey_plan_filename}
          </div>
          <span className="small fw-bold text-success">Ready to publish properties below</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-bold">Government ID / NIN Number</label>
              <input
                type="text"
                className="form-control rounded-3"
                placeholder="e.g. NIN-8824109921"
                value={govId}
                onChange={(e) => setGovId(e.target.value)}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-bold">
                Certificate of Occupancy (C of O)
              </label>
              <label className="d-block border border-2 border-dashed border-sky-soft rounded-3 p-3 text-center bg-sky-soft cursor-pointer">
                <UploadCloud size={20} className="text-sky-primary mb-1" />
                <div className="small fw-semibold text-dark text-truncate">
                  {cOfOFile || 'Upload C of O (PDF / Image)'}
                </div>
                <input
                  type="file"
                  className="d-none"
                  accept=".pdf,image/*"
                  onChange={(e) => handleFilePick(e, setCOfOFile)}
                />
              </label>
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-bold">Registered Survey Plan</label>
              <label className="d-block border border-2 border-dashed border-sky-soft rounded-3 p-3 text-center bg-sky-soft cursor-pointer">
                <FileCheck2 size={20} className="text-sky-primary mb-1" />
                <div className="small fw-semibold text-dark text-truncate">
                  {surveyFile || 'Upload Survey Plan (PDF / Image)'}
                </div>
                <input
                  type="file"
                  className="d-none"
                  accept=".pdf,image/*"
                  onChange={(e) => handleFilePick(e, setSurveyFile)}
                />
              </label>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="small text-muted">
              Tip: After submitting, you can approve it immediately in the{' '}
              <strong>Verification Desk</strong> tab to test publishing.
            </span>
            <button
              type="submit"
              disabled={!govId || !cOfOFile || !surveyFile}
              className="btn btn-sky px-4"
            >
              {status === 'pending' ? 'Update Submitted Docs' : 'Submit for Verification'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
