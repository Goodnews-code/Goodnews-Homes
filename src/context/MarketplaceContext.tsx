import React, { createContext, useContext, useEffect, useState } from 'react';
import { Bid, BidStatus, OwnerVerification, Property, PropertyStatus, VerificationStatus } from '../types/database';
import { SEED_BIDS, SEED_PROPERTIES, SEED_VERIFICATIONS } from '../data/seedData';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface MarketplaceContextValue {
  properties: Property[];
  verifications: OwnerVerification[];
  bids: Bid[];
  getOwnerVerification: (ownerId: string) => OwnerVerification | undefined;
  isOwnerVerified: (ownerId: string) => boolean;
  submitVerification: (payload: {
    gov_id_number: string;
    c_of_o_filename: string;
    survey_plan_filename: string;
  }) => void;
  reviewVerification: (verificationId: string, status: VerificationStatus, reviewerNote?: string) => void;
  addProperty: (payload: Omit<Property, 'id' | 'owner_id' | 'status' | 'created_at'>) => Property | null;
  placeBid: (payload: {
    property_id: string;
    bid_amount_per_annum: number;
    proposed_move_in: string;
    message: string;
  }) => boolean;
  updateBidStatus: (bidId: string, status: BidStatus) => void;
  updatePropertyStatus: (propertyId: string, status: PropertyStatus) => void;
  getBidsForProperty: (propertyId: string) => Bid[];
}

const MarketplaceContext = createContext<MarketplaceContextValue | undefined>(undefined);

const STORAGE_PROPS = 'skykey_properties';
const STORAGE_VERS = 'skykey_verifications';
const STORAGE_BIDS = 'skykey_bids';

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const [properties, setProperties] = useState<Property[]>(() => {
    const saved = localStorage.getItem(STORAGE_PROPS);
    return saved ? JSON.parse(saved) : SEED_PROPERTIES;
  });

  const [verifications, setVerifications] = useState<OwnerVerification[]>(() => {
    const saved = localStorage.getItem(STORAGE_VERS);
    return saved ? JSON.parse(saved) : SEED_VERIFICATIONS;
  });

  const [bids, setBids] = useState<Bid[]>(() => {
    const saved = localStorage.getItem(STORAGE_BIDS);
    return saved ? JSON.parse(saved) : SEED_BIDS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_PROPS, JSON.stringify(properties));
  }, [properties]);

  useEffect(() => {
    localStorage.setItem(STORAGE_VERS, JSON.stringify(verifications));
  }, [verifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_BIDS, JSON.stringify(bids));
  }, [bids]);

  const getOwnerVerification = (ownerId: string) =>
    verifications.find((v) => v.owner_id === ownerId);

  const isOwnerVerified = (ownerId: string) =>
    verifications.some((v) => v.owner_id === ownerId && v.status === 'verified');

  const submitVerification = (payload: {
    gov_id_number: string;
    c_of_o_filename: string;
    survey_plan_filename: string;
  }) => {
    if (!user) {
      openAuthModal('Sign in as a Property Owner to submit your C of O and Survey Plan.');
      return;
    }

    const newRecord: OwnerVerification = {
      id: `ver-${Date.now()}`,
      owner_id: user.id,
      gov_id_number: payload.gov_id_number,
      c_of_o_path: `verification-docs/${user.id}/${payload.c_of_o_filename}`,
      c_of_o_filename: payload.c_of_o_filename,
      survey_plan_path: `verification-docs/${user.id}/${payload.survey_plan_filename}`,
      survey_plan_filename: payload.survey_plan_filename,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    setVerifications((prev) => {
      const filtered = prev.filter((v) => v.owner_id !== user.id);
      return [newRecord, ...filtered];
    });
    showToast('C of O & Survey Plan submitted for verification!', 'success');
  };

  const reviewVerification = (
    verificationId: string,
    status: VerificationStatus,
    reviewerNote?: string
  ) => {
    setVerifications((prev) =>
      prev.map((v) =>
        v.id === verificationId
          ? {
              ...v,
              status,
              reviewer_note: reviewerNote,
              verified_at: status === 'verified' ? new Date().toISOString() : undefined,
            }
          : v
      )
    );
    showToast(
      status === 'verified'
        ? 'Owner verified! Property publishing is now unlocked.'
        : 'Verification status updated.',
      status === 'verified' ? 'success' : 'info'
    );
  };

  const addProperty = (
    payload: Omit<Property, 'id' | 'owner_id' | 'status' | 'created_at'>
  ): Property | null => {
    if (!user) {
      openAuthModal('Please sign in to upload a property.');
      return null;
    }
    if (!isOwnerVerified(user.id)) {
      showToast('Your C of O & Survey Plan must be verified before publishing.', 'warning');
      return null;
    }
    const propId = `prop-${Date.now()}`;
    const newProperty: Property = {
      ...payload,
      id: propId,
      owner_id: user.id,
      status: 'available',
      created_at: new Date().toISOString(),
      images: payload.images.map((img, idx) => ({
        ...img,
        id: `img-${propId}-${idx}`,
        property_id: propId,
      })),
    };
    setProperties((prev) => [newProperty, ...prev]);
    showToast('Property published live with 0% agent fees!', 'success');
    return newProperty;
  };

  const placeBid = (payload: {
    property_id: string;
    bid_amount_per_annum: number;
    proposed_move_in: string;
    message: string;
  }): boolean => {
    if (!user) {
      openAuthModal('Create a free account or sign in to place a bid on this property.');
      return false;
    }

    const target = properties.find((p) => p.id === payload.property_id);
    if (target && target.owner_id === user.id) {
      showToast('You cannot bid on your own property.', 'warning');
      return false;
    }

    const newBid: Bid = {
      id: `bid-${Date.now()}`,
      property_id: payload.property_id,
      bidder_id: user.id,
      bid_amount_per_annum: payload.bid_amount_per_annum,
      proposed_move_in: payload.proposed_move_in,
      message: payload.message,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setBids((prev) => [newBid, ...prev]);
    showToast('Bid submitted directly to the property owner!', 'success');
    return true;
  };

  const updateBidStatus = (bidId: string, status: BidStatus) => {
    setBids((prev) => prev.map((b) => (b.id === bidId ? { ...b, status } : b)));
    if (status === 'accepted') {
      const acceptedBid = bids.find((b) => b.id === bidId);
      if (acceptedBid) {
        setProperties((prev) =>
          prev.map((p) =>
            p.id === acceptedBid.property_id ? { ...p, status: 'under_offer' } : p
          )
        );
      }
      showToast('Bid accepted! Direct contact details are now unlocked.', 'success');
    } else {
      showToast(`Bid marked as ${status}.`, 'info');
    }
  };

  const updatePropertyStatus = (propertyId: string, status: PropertyStatus) => {
    setProperties((prev) => prev.map((p) => (p.id === propertyId ? { ...p, status } : p)));
    showToast(
      status === 'suspended'
        ? 'Property listing suspended by Admin.'
        : `Property status updated to ${status}.`,
      status === 'suspended' ? 'warning' : 'success'
    );
  };

  const getBidsForProperty = (propertyId: string) =>
    bids
      .filter((b) => b.property_id === propertyId)
      .sort((a, b) => b.bid_amount_per_annum - a.bid_amount_per_annum);

  return (
    <MarketplaceContext.Provider
      value={{
        properties,
        verifications,
        bids,
        getOwnerVerification,
        isOwnerVerified,
        submitVerification,
        reviewVerification,
        addProperty,
        placeBid,
        updateBidStatus,
        updatePropertyStatus,
        getBidsForProperty,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used within MarketplaceProvider');
  return ctx;
}
