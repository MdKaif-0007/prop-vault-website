import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_PROPERTIES, INITIAL_SITE_VISITS } from '../data/seedData';

const STORAGE_KEYS = {
  PROPERTIES: 'propvault_properties_v1',
  VISITS: 'propvault_site_visits_v1',
  SHORTLIST: 'propvault_shortlist_v1',
  COMPARE: 'propvault_compare_v1',
};

const DEFAULT_SHORTLIST = ['prop-1', 'prop-5'];

function sanitizeEmDashes(items) {
  if (!Array.isArray(items)) return items;
  return items.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const copy = { ...item };
    ['title', 'propertyTitle', 'possessionDate', 'floorInfo'].forEach((field) => {
      if (typeof copy[field] === 'string' && copy[field].includes('—')) {
        copy[field] = copy[field].replace(/\s*—\s*/g, ' · ');
      }
    });
    return copy;
  });
}

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sanitizeEmDashes(parsed) : parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

const PropVaultContext = createContext(null);

export function PropVaultProvider({ children }) {
  const [properties, setProperties] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.PROPERTIES, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    writeStorage(STORAGE_KEYS.PROPERTIES, INITIAL_PROPERTIES);
    return INITIAL_PROPERTIES;
  });

  const [siteVisits, setSiteVisits] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.VISITS, null);
    if (Array.isArray(stored)) return stored;
    writeStorage(STORAGE_KEYS.VISITS, INITIAL_SITE_VISITS);
    return INITIAL_SITE_VISITS;
  });

  const [shortlistedIds, setShortlistedIds] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.SHORTLIST, null);
    if (Array.isArray(stored)) return stored;
    writeStorage(STORAGE_KEYS.SHORTLIST, DEFAULT_SHORTLIST);
    return DEFAULT_SHORTLIST;
  });

  const [compareIds, setCompareIds] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.COMPARE, null);
    if (Array.isArray(stored)) return stored;
    return [];
  });

  const [isShortlistOpen, setIsShortlistOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [quickVisitProperty, setQuickVisitProperty] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  // Cross-tab synchronization
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEYS.PROPERTIES && e.newValue) {
        try {
          setProperties(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === STORAGE_KEYS.VISITS && e.newValue) {
        try {
          setSiteVisits(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === STORAGE_KEYS.SHORTLIST && e.newValue) {
        try {
          setShortlistedIds(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === STORAGE_KEYS.COMPARE && e.newValue) {
        try {
          setCompareIds(JSON.parse(e.newValue));
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleShortlist = useCallback(
    (propertyId) => {
      setShortlistedIds((prev) => {
        const exists = prev.includes(propertyId);
        const next = exists ? prev.filter((id) => id !== propertyId) : [...prev, propertyId];
        writeStorage(STORAGE_KEYS.SHORTLIST, next);
        showToast(exists ? 'Removed from Shortlist' : 'Saved to Shortlist');
        return next;
      });
    },
    [showToast]
  );

  const toggleCompare = useCallback(
    (propertyId) => {
      setCompareIds((prev) => {
        const exists = prev.includes(propertyId);
        if (exists) {
          const next = prev.filter((id) => id !== propertyId);
          writeStorage(STORAGE_KEYS.COMPARE, next);
          return next;
        }
        if (prev.length >= 3) {
          showToast('You can compare up to 3 properties side-by-side', 'warning');
          return prev;
        }
        const next = [...prev, propertyId];
        writeStorage(STORAGE_KEYS.COMPARE, next);
        showToast('Added to Compare tray');
        return next;
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    writeStorage(STORAGE_KEYS.COMPARE, []);
  }, []);

  const addSiteVisit = useCallback(
    ({ property, buyerName, buyerPhone, visitMode, preferredDate, preferredSlot, notes = '' }) => {
      const newLead = {
        id: `lead-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        propertyId: property.id,
        propertyTitle: property.title,
        propertySlug: property.slug,
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        visitMode,
        preferredDate,
        preferredSlot,
        status: 'new',
        createdAt: new Date().toISOString(),
        notes,
      };
      setSiteVisits((prev) => {
        const next = [newLead, ...prev];
        writeStorage(STORAGE_KEYS.VISITS, next);
        return next;
      });
      return newLead;
    },
    []
  );

  const addMultiPropertyVisits = useCallback(
    ({ targetProperties, buyerName, buyerPhone, visitMode, preferredDate, preferredSlot }) => {
      const created = targetProperties.map((property, idx) => ({
        id: `lead-${Date.now()}-${idx}`,
        propertyId: property.id,
        propertyTitle: property.title,
        propertySlug: property.slug,
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        visitMode,
        preferredDate,
        preferredSlot,
        status: 'new',
        createdAt: new Date().toISOString(),
        notes: `Multi-property tour (${targetProperties.length} shortlisted properties)`,
      }));
      setSiteVisits((prev) => {
        const next = [...created, ...prev];
        writeStorage(STORAGE_KEYS.VISITS, next);
        return next;
      });
      showToast(`Scheduled visit for ${targetProperties.length} shortlisted properties!`);
      return created;
    },
    [showToast]
  );

  const updateSiteVisitStatus = useCallback(
    (leadId, status) => {
      setSiteVisits((prev) => {
        const next = prev.map((lead) => (lead.id === leadId ? { ...lead, status } : lead));
        writeStorage(STORAGE_KEYS.VISITS, next);
        return next;
      });
      const label = status === 'confirmed' ? 'Marked Scheduled' : status === 'completed' ? 'Marked Completed' : 'Updated';
      showToast(label);
    },
    [showToast]
  );

  const addProperty = useCallback(
    (newProp) => {
      setProperties((prev) => {
        const next = [newProp, ...prev];
        writeStorage(STORAGE_KEYS.PROPERTIES, next);
        return next;
      });
      showToast('Property published live & RERA queued for verification!');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    setProperties(INITIAL_PROPERTIES);
    setSiteVisits(INITIAL_SITE_VISITS);
    setShortlistedIds(DEFAULT_SHORTLIST);
    setCompareIds([]);
    writeStorage(STORAGE_KEYS.PROPERTIES, INITIAL_PROPERTIES);
    writeStorage(STORAGE_KEYS.VISITS, INITIAL_SITE_VISITS);
    writeStorage(STORAGE_KEYS.SHORTLIST, DEFAULT_SHORTLIST);
    writeStorage(STORAGE_KEYS.COMPARE, []);
    showToast('Demo listings and leads restored to defaults');
  }, [showToast]);

  const shortlistedProperties = properties.filter((p) => shortlistedIds.includes(p.id));
  const compareProperties = properties.filter((p) => compareIds.includes(p.id));

  return (
    <PropVaultContext.Provider
      value={{
        properties,
        siteVisits,
        shortlistedIds,
        shortlistedProperties,
        compareIds,
        compareProperties,
        isShortlistOpen,
        setIsShortlistOpen,
        isCompareOpen,
        setIsCompareOpen,
        quickVisitProperty,
        setQuickVisitProperty,
        toast,
        showToast,
        toggleShortlist,
        toggleCompare,
        clearCompare,
        addSiteVisit,
        addMultiPropertyVisits,
        updateSiteVisitStatus,
        addProperty,
        resetDemoData,
      }}
    >
      {children}
    </PropVaultContext.Provider>
  );
}

export function usePropVault() {
  const ctx = useContext(PropVaultContext);
  if (!ctx) {
    throw new Error('usePropVault must be used within a PropVaultProvider');
  }
  return ctx;
}
