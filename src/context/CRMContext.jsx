import React, { useEffect, useMemo, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { CRMContext, useCRM } from './crmContextStore';
import {
  SEED_VERSION,
  SEED_ROLES,
  SEED_TEAMS,
  SEED_USERS,
  SEED_OWNERS,
  SEED_PROJECTS,
  SEED_BUILDINGS,
  SEED_UNITS,
  SEED_PROPERTIES,
  SEED_CONTACTS,
  SEED_COMPANIES,
  SEED_BROKERS,
  SEED_LEADS,
  SEED_DEALS,
  SEED_SITE_VISITS,
  SEED_BOOKINGS,
  SEED_PAYMENTS,
  SEED_COMMISSIONS,
  SEED_DOCUMENTS,
  SEED_ACTIVITIES,
  SEED_NOTIFICATIONS,
  SEED_SETTINGS,
  SEED_QUOTATIONS,
  SEED_LOANS,
  SEED_HANDOVERS,
  SEED_CAMPAIGNS,
} from '../data/seedData';
import { DEAL_STAGES } from '../constants/crmConfig';

const STORAGE_KEY = 'skyvista_real_estate_crm_state';

function getInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === SEED_VERSION) {
        return {
          ...buildFreshSeedState(),
          isAuthenticated: Boolean(parsed.isAuthenticated),
          ...parsed,
        };
      }
    }
  } catch {
    // ignore storage corruption and fall back to seed
  }
  return buildFreshSeedState();
}

function buildFreshSeedState() {
  return {
    version: SEED_VERSION,
    isAuthenticated: false,
    activeUserId: 'usr-1',
    roles: SEED_ROLES,
    teams: SEED_TEAMS,
    users: SEED_USERS,
    owners: SEED_OWNERS,
    projects: SEED_PROJECTS,
    buildings: SEED_BUILDINGS,
    units: SEED_UNITS,
    properties: SEED_PROPERTIES,
    contacts: SEED_CONTACTS,
    companies: SEED_COMPANIES,
    brokers: SEED_BROKERS,
    leads: SEED_LEADS,
    deals: SEED_DEALS,
    siteVisits: SEED_SITE_VISITS,
    bookings: SEED_BOOKINGS,
    payments: SEED_PAYMENTS,
    commissions: SEED_COMMISSIONS,
    documents: SEED_DOCUMENTS,
    activities: SEED_ACTIVITIES,
    notifications: SEED_NOTIFICATIONS,
    settings: SEED_SETTINGS,
    quotations: SEED_QUOTATIONS,
    loans: SEED_LOANS,
    handovers: SEED_HANDOVERS,
    campaigns: SEED_CAMPAIGNS,
  };
}

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function CRMProvider({ children }) {
  const [state, setState] = useState(getInitialState);

  useEffect(() => {
    const save = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore quota errors
      }
    };
    const timer = setTimeout(save, 250);
    window.addEventListener('beforeunload', save);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeunload', save);
    };
  }, [state]);

  const activeUser = useMemo(
    () => state.users.find((u) => u.id === state.activeUserId) || state.users[0],
    [state.users, state.activeUserId]
  );

  const activeRole = useMemo(
    () => state.roles.find((r) => r.id === activeUser?.roleId) || state.roles[0],
    [state.roles, activeUser]
  );

  const getEffectiveRouteActions = useCallback((role, routePath, moduleId) => {
    if (!role) return ['view', 'create', 'edit', 'delete', 'export', 'assign'];
    const custom = role.routePermissions?.[routePath];
    const base = Array.isArray(custom) ? custom : role.permissions?.[moduleId] || [];
    const hidden = role.hiddenRoutes || [];
    if (hidden.includes(routePath)) {
      return base.filter((a) => a !== 'view');
    }
    return base;
  }, []);

  const getEffectiveUserRouteActions = useCallback(
    (user, role, routePath, moduleId) => {
      const userCustom = user?.routePermissions?.[routePath];
      if (Array.isArray(userCustom)) return userCustom;
      return getEffectiveRouteActions(role, routePath, moduleId);
    },
    [getEffectiveRouteActions]
  );

  const can = useCallback(
    (moduleId, action = 'view') => {
      if (!activeRole) return true;
      const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
      const basePath = '/' + (pathname.split('/')[1] || '');
      const hasUserOverride =
        Array.isArray(activeUser?.routePermissions?.[pathname]) ||
        Array.isArray(activeUser?.routePermissions?.[basePath]);
      const hasRoleOverride =
        Array.isArray(activeRole?.routePermissions?.[pathname]) ||
        Array.isArray(activeRole?.routePermissions?.[basePath]);

      if (hasUserOverride || hasRoleOverride) {
        const targetPath =
          Array.isArray(activeUser?.routePermissions?.[pathname]) ||
          Array.isArray(activeRole?.routePermissions?.[pathname])
            ? pathname
            : basePath;
        const routeActions = getEffectiveUserRouteActions(
          activeUser,
          activeRole,
          targetPath,
          moduleId
        );
        return routeActions.includes(action);
      }

      const perms = activeRole.permissions?.[moduleId];
      if (!perms) return false;
      return perms.includes(action);
    },
    [activeUser, activeRole, getEffectiveUserRouteActions]
  );

  const canAccessRoute = useCallback(
    (routePath, moduleId) => {
      if (!activeRole) return true;
      const actions = getEffectiveUserRouteActions(activeUser, activeRole, routePath, moduleId);
      return actions.includes('view');
    },
    [activeUser, activeRole, getEffectiveUserRouteActions]
  );

  const appendActivity = useCallback((prev, entry) => {
    const actor = prev.users.find((u) => u.id === prev.activeUserId)?.name || 'System';
    const act = {
      id: uid('act'),
      timestamp: new Date().toISOString(),
      actorName: actor,
      completed: true,
      dueAt: '',
      ...entry,
    };
    return [act, ...prev.activities];
  }, []);

  const appendNotification = useCallback((prev, notif) => {
    const item = {
      id: uid('notif'),
      timeLabel: 'Just now',
      unread: true,
      ...notif,
    };
    return [item, ...prev.notifications];
  }, []);

  const switchActiveUser = useCallback((userId) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    setState((prev) => ({ ...prev, activeUserId: userId }));
    toast.success(`Switched to ${target.name}`);
  }, [state.users]);

  const loginUser = useCallback(({ email, password }) => {
    const trimmedEmail = (email || '').trim().toLowerCase();
    const matched = state.users.find((u) => u.email.toLowerCase() === trimmedEmail);
    if (!matched) {
      return { ok: false, field: 'email', error: 'No user account found for this email.' };
    }
    if (matched.status !== 'Active') {
      return { ok: false, field: 'email', error: 'This user account is inactive.' };
    }
    const expectedPassword = matched.password || 'skyvista2026';
    if (password !== expectedPassword) {
      return { ok: false, field: 'password', error: 'Incorrect password.' };
    }
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      activeUserId: matched.id,
      activities: [
        {
          id: uid('act'),
          type: 'Session',
          title: `${matched.name} signed in`,
          description: `Authenticated workspace session started.`,
          actorName: matched.name,
          relatedType: 'user',
          relatedId: matched.id,
          timestamp: new Date().toISOString(),
          completed: true,
          dueAt: '',
        },
        ...prev.activities,
      ],
    }));
    toast.success(`Signed in as ${matched.name}`);
    return { ok: true, user: matched };
  }, [state.users]);

  const registerUser = useCallback(({ name, email, phone, password, roleId, title, department }) => {
    const trimmedEmail = (email || '').trim().toLowerCase();
    const exists = state.users.some((u) => u.email.toLowerCase() === trimmedEmail);
    if (exists) {
      return { ok: false, field: 'email', error: 'An account with this email already exists.' };
    }
    const newUser = {
      id: uid('usr'),
      name: name.trim(),
      email: email.trim(),
      phone: (phone || '').trim() || '+91 98250 00000',
      password,
      roleId: roleId || 'role-sales-agent',
      title: (title || '').trim() || 'Property Advisor',
      department: (department || '').trim() || 'Sales',
      teamId: state.teams[0]?.id || 'team-amd',
      status: 'Active',
      monthlyTarget: 20000000,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      isAuthenticated: true,
      activeUserId: newUser.id,
      activities: [
        {
          id: uid('act'),
          type: 'User',
          title: `New user created – ${newUser.name}`,
          description: `Account created and signed into CRM workspace.`,
          actorName: newUser.name,
          relatedType: 'user',
          relatedId: newUser.id,
          timestamp: new Date().toISOString(),
          completed: true,
          dueAt: '',
        },
        ...prev.activities,
      ],
    }));
    toast.success(`Account created & signed in as ${newUser.name}`);
    return { ok: true, user: newUser };
  }, [state.users, state.teams]);

  const logoutUser = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
    toast.success('Signed out');
  }, []);

  const resetDemoData = useCallback(() => {
    setState((prev) => {
      const fresh = { ...buildFreshSeedState(), isAuthenticated: prev.isAuthenticated };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    });
    toast.success('Workspace records reset to defaults');
  }, []);

  // --- LEADS ---
  const createLead = useCallback((payload) => {
    const newLead = {
      id: uid('lead'),
      code: `LEAD-2026-${String(Math.floor(113 + Math.random() * 880))}`,
      createdAt: new Date().toISOString(),
      lastContactAt: new Date().toISOString(),
      score: payload.score ?? 72,
      interestedPropertyIds: payload.interestedPropertyIds || [],
      preferredLocations: payload.preferredLocations || [],
      propertyTypes: payload.propertyTypes || [],
      ...payload,
    };
    setState((prev) => ({
      ...prev,
      leads: [newLead, ...prev.leads],
      activities: appendActivity(prev, {
        type: 'Lead Inquiry',
        title: `New lead added – ${newLead.name}`,
        description: `${newLead.leadType} inquiry (${newLead.requirement}) created in ${newLead.status} stage.`,
        relatedType: 'lead',
        relatedId: newLead.id,
      }),
      notifications: appendNotification(prev, {
        title: 'New lead created',
        message: `${newLead.name} (${newLead.priority} priority) added to pipeline.`,
        route: `/leads/${newLead.id}`,
        category: 'lead',
      }),
    }));
    toast.success('Lead created');
    return newLead;
  }, [appendActivity, appendNotification]);

  const updateLead = useCallback((id, updates) => {
    setState((prev) => {
      const target = prev.leads.find((l) => l.id === id);
      if (!target) return prev;
      const updatedLeads = prev.leads.map((l) =>
        l.id === id ? { ...l, ...updates, lastContactAt: new Date().toISOString() } : l
      );
      return {
        ...prev,
        leads: updatedLeads,
        activities: appendActivity(prev, {
          type: 'Lead Update',
          title: `Lead updated – ${target.name}`,
          description: updates.status && updates.status !== target.status
            ? `Lead stage changed from ${target.status} to ${updates.status}.`
            : `Updated lead profile & requirements.`,
          relatedType: 'lead',
          relatedId: id,
        }),
      };
    });
    toast.success('Lead details saved');
  }, [appendActivity]);

  const deleteLead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.filter((l) => l.id !== id),
    }));
    toast.success('Lead removed');
  }, []);

  const convertLead = useCallback((leadId, { createDeal = true, propertyId = '', dealValue = 0 } = {}) => {
    let result = { contact: null, deal: null };
    setState((prev) => {
      const lead = prev.leads.find((l) => l.id === leadId);
      if (!lead) return prev;

      let contact = prev.contacts.find((c) => c.id === lead.contactId || c.phone === lead.phone);
      let nextContacts = prev.contacts;
      if (!contact) {
        contact = {
          id: uid('cnt'),
          name: lead.name,
          phone: lead.phone,
          email: lead.email || '',
          companyId: '',
          types: [lead.leadType || 'Buyer'],
          city: lead.preferredLocations?.[0] || 'Ahmedabad',
          address: lead.preferredLocations?.join(', ') || '',
          preferredLocations: lead.preferredLocations || [],
          budgetMin: lead.budgetMin || 0,
          budgetMax: lead.budgetMax || 0,
          assignedOwnerId: lead.assignedAgentId,
          tags: ['Converted Lead'],
          notes: lead.notes || '',
        };
        nextContacts = [contact, ...prev.contacts];
      }

      let nextDeals = prev.deals;
      let createdDeal = null;
      if (createDeal) {
        const linkedPropId = propertyId || lead.interestedPropertyIds?.[0] || prev.properties[0]?.id || '';
        const linkedProp = prev.properties.find((p) => p.id === linkedPropId);
        createdDeal = {
          id: uid('deal'),
          code: `DEAL-2026-${String(Math.floor(100 + Math.random() * 899))}`,
          title: `${linkedProp?.title || 'Property Deal'} - ${lead.name}`,
          leadId: lead.id,
          contactId: contact.id,
          propertyId: linkedPropId,
          assignedAgentId: lead.assignedAgentId,
          brokerId: lead.brokerId || '',
          stage: 'Qualified',
          value: Number(dealValue) || linkedProp?.price || lead.budgetMax || lead.budgetMin || 12500000,
          probability: 50,
          expectedCloseDate: '2027-02-15',
          lostReason: '',
          notes: `Converted from lead ${lead.code}.`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        nextDeals = [createdDeal, ...prev.deals];
      }

      result = { contact, deal: createdDeal };

      return {
        ...prev,
        contacts: nextContacts,
        deals: nextDeals,
        leads: prev.leads.map((l) =>
          l.id === leadId ? { ...l, status: 'Converted', contactId: contact.id } : l
        ),
        activities: appendActivity(prev, {
          type: 'Conversion',
          title: `Lead converted – ${lead.name}`,
          description: createDeal
            ? `Converted to Contact and active Deal (${createdDeal.code}).`
            : `Converted to Contact in directory.`,
          relatedType: createdDeal ? 'deal' : 'contact',
          relatedId: createdDeal ? createdDeal.id : contact.id,
        }),
      };
    });
    toast.success('Lead converted to Contact & Deal');
    return result;
  }, [appendActivity]);

  // --- CONTACTS & COMPANIES ---
  const createContact = useCallback((payload) => {
    const newContact = { id: uid('cnt'), tags: [], types: ['Buyer'], ...payload };
    setState((prev) => ({
      ...prev,
      contacts: [newContact, ...prev.contacts],
      activities: appendActivity(prev, {
        type: 'Contact',
        title: `Contact added – ${newContact.name}`,
        description: `Added ${newContact.types.join(', ')} contact in ${newContact.city || 'directory'}.`,
        relatedType: 'contact',
        relatedId: newContact.id,
      }),
    }));
    toast.success('Contact saved');
    return newContact;
  }, [appendActivity]);

  const updateContact = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    toast.success('Contact updated');
  }, []);

  const deleteContact = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((c) => c.id !== id),
    }));
    toast.success('Contact deleted');
  }, []);

  const createCompany = useCallback((payload) => {
    const newCompany = { id: uid('cmp'), ...payload };
    setState((prev) => ({ ...prev, companies: [newCompany, ...prev.companies] }));
    toast.success('Company added');
    return newCompany;
  }, []);

  const updateCompany = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    toast.success('Company updated');
  }, []);

  const deleteCompany = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.filter((c) => c.id !== id),
    }));
    toast.success('Company removed');
  }, []);

  // --- PROPERTIES & OWNERS ---
  const createProperty = useCallback((payload) => {
    const newProp = {
      id: uid('prop'),
      code: `PROP-${(payload.city || 'IND').slice(0, 3).toUpperCase()}-${String(Math.floor(100 + Math.random() * 899))}`,
      createdAt: new Date().toISOString().slice(0, 10),
      imageUrl: payload.imageUrl || '/images/prop-apt-1.jpg',
      gallery: payload.gallery || [payload.imageUrl || '/images/prop-apt-1.jpg'],
      amenities: payload.amenities || [],
      ...payload,
    };
    setState((prev) => ({
      ...prev,
      properties: [newProp, ...prev.properties],
      activities: appendActivity(prev, {
        type: 'Property',
        title: `Property listed – ${newProp.title}`,
        description: `${newProp.type} in ${newProp.locality}, ${newProp.city} (${newProp.transactionType}).`,
        relatedType: 'property',
        relatedId: newProp.id,
      }),
    }));
    toast.success('Property created');
    return newProp;
  }, [appendActivity]);

  const updateProperty = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
    toast.success('Property details saved');
  }, []);

  const deleteProperty = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      properties: prev.properties.filter((p) => p.id !== id),
    }));
    toast.success('Property deleted');
  }, []);

  const createOwner = useCallback((payload) => {
    const owner = { id: uid('own'), ...payload };
    setState((prev) => ({ ...prev, owners: [owner, ...prev.owners] }));
    toast.success('Property owner added');
    return owner;
  }, []);

  const updateOwner = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      owners: prev.owners.map((o) => (o.id === id ? { ...o, ...updates } : o)),
    }));
    toast.success('Owner details updated');
  }, []);

  // --- PROJECTS & UNITS ---
  const createProject = useCallback((payload) => {
    const project = {
      id: uid('proj'),
      code: `PRJ-${(payload.city || 'IND').slice(0, 3).toUpperCase()}-${String(Math.floor(10 + Math.random() * 89))}`,
      imageUrl: payload.imageUrl || '/images/prop-construction-1.jpg',
      amenities: payload.amenities || [],
      ...payload,
    };
    setState((prev) => ({ ...prev, projects: [project, ...prev.projects] }));
    toast.success('Project created');
    return project;
  }, []);

  const updateUnitStatus = useCallback((unitId, status) => {
    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) => (u.id === unitId ? { ...u, status } : u)),
      activities: appendActivity(prev, {
        type: 'Inventory',
        title: `Unit ${prev.units.find((u) => u.id === unitId)?.code || ''} marked ${status}`,
        description: `Inventory status updated in project explorer.`,
        relatedType: 'project',
        relatedId: prev.units.find((u) => u.id === unitId)?.projectId || '',
      }),
    }));
    toast.success(`Unit marked ${status}`);
  }, [appendActivity]);

  // --- DEALS & PIPELINE ---
  const createDeal = useCallback((payload) => {
    const stageMeta = DEAL_STAGES.find((s) => s.id === payload.stage) || DEAL_STAGES[0];
    const newDeal = {
      id: uid('deal'),
      code: `DEAL-2026-${String(Math.floor(100 + Math.random() * 899))}`,
      probability: payload.probability ?? stageMeta.probability,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lostReason: '',
      ...payload,
    };
    setState((prev) => ({
      ...prev,
      deals: [newDeal, ...prev.deals],
      activities: appendActivity(prev, {
        type: 'Deal Update',
        title: `New deal created – ${newDeal.title}`,
        description: `Added to ${newDeal.stage} stage.`,
        relatedType: 'deal',
        relatedId: newDeal.id,
      }),
    }));
    toast.success('Deal created');
    return newDeal;
  }, [appendActivity]);

  const updateDeal = useCallback((id, updates) => {
    setState((prev) => {
      const target = prev.deals.find((d) => d.id === id);
      if (!target) return prev;
      const stageMeta = updates.stage ? DEAL_STAGES.find((s) => s.id === updates.stage) : null;
      const nextProbability = updates.probability ?? (stageMeta ? stageMeta.probability : target.probability);
      return {
        ...prev,
        deals: prev.deals.map((d) =>
          d.id === id
            ? { ...d, ...updates, probability: nextProbability, updatedAt: new Date().toISOString() }
            : d
        ),
        activities: appendActivity(prev, {
          type: 'Deal Update',
          title: updates.stage && updates.stage !== target.stage
            ? `Deal moved to ${updates.stage} – ${target.title}`
            : `Deal updated – ${target.title}`,
          description: updates.lostReason ? `Reason: ${updates.lostReason}` : `Pipeline record updated.`,
          relatedType: 'deal',
          relatedId: id,
        }),
      };
    });
    toast.success('Deal updated');
  }, [appendActivity]);

  const deleteDeal = useCallback((id) => {
    setState((prev) => ({ ...prev, deals: prev.deals.filter((d) => d.id !== id) }));
    toast.success('Deal deleted');
  }, []);

  // --- SITE VISITS ---
  const createSiteVisit = useCallback((payload) => {
    const visit = {
      id: uid('vis'),
      code: `VIS-2026-${String(Math.floor(100 + Math.random() * 899))}`,
      durationMinutes: 45,
      status: 'Scheduled',
      type: 'Site Visit',
      ...payload,
    };
    setState((prev) => ({
      ...prev,
      siteVisits: [visit, ...prev.siteVisits],
      activities: appendActivity(prev, {
        type: 'Site Visit',
        title: `Visit scheduled – ${visit.title}`,
        description: `Scheduled at ${visit.location || 'site'} for ${new Date(visit.scheduledAt).toLocaleString('en-IN')}.`,
        relatedType: 'visit',
        relatedId: visit.id,
      }),
      notifications: appendNotification(prev, {
        title: 'Site visit scheduled',
        message: `${visit.title} (${visit.location})`,
        route: '/site-visits',
        category: 'visit',
      }),
    }));
    toast.success('Site visit scheduled');
    return visit;
  }, [appendActivity, appendNotification]);

  const updateSiteVisit = useCallback((id, updates) => {
    setState((prev) => {
      const target = prev.siteVisits.find((v) => v.id === id);
      if (!target) return prev;
      return {
        ...prev,
        siteVisits: prev.siteVisits.map((v) => (v.id === id ? { ...v, ...updates } : v)),
        activities: appendActivity(prev, {
          type: 'Site Visit',
          title: `Site visit ${updates.status ? updates.status.toLowerCase() : 'updated'} – ${target.title}`,
          description: updates.feedback ? `Feedback: ${updates.feedback}` : `Visit record updated.`,
          relatedType: 'visit',
          relatedId: id,
        }),
      };
    });
    toast.success('Site visit updated');
  }, [appendActivity]);

  // --- BOOKINGS, PAYMENTS & COMMISSIONS ---
  const createBooking = useCallback((payload) => {
    const booking = {
      id: uid('book'),
      code: `BOOK-2026-${String(Math.floor(100 + Math.random() * 899))}`,
      bookingDate: payload.bookingDate || new Date().toISOString().slice(0, 10),
      status: payload.status || 'Confirmed',
      ...payload,
    };

    const initialPayment = {
      id: uid('pay'),
      invoiceNumber: `INV-2026-${String(Math.floor(500 + Math.random() * 499))}`,
      bookingId: booking.id,
      contactId: booking.contactId,
      amount: Number(booking.bookingAmount) || 0,
      expectedAmount: Number(booking.bookingAmount) || 0,
      type: 'Booking Token Advance',
      method: payload.paymentMethod || 'RTGS / NEFT',
      reference: `UTR${String(Math.floor(1000000000 + Math.random() * 8999999999))}`,
      dueDate: booking.bookingDate,
      receivedAt: new Date().toISOString(),
      status: 'Paid',
      notes: 'Initial booking deposit.',
    };

    const balanceTranche = {
      id: uid('pay'),
      invoiceNumber: `INV-2026-${String(Math.floor(500 + Math.random() * 499))}`,
      bookingId: booking.id,
      contactId: booking.contactId,
      amount: 0,
      expectedAmount: Math.max(0, Number(booking.agreedValue) - Number(booking.bookingAmount)),
      type: 'Allotment & Possession Balance',
      method: 'RTGS / NEFT',
      reference: 'PENDING',
      dueDate: '2027-02-15',
      receivedAt: '',
      status: 'Pending',
      notes: 'Remaining balance schedule.',
    };

    setState((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
      payments: [initialPayment, balanceTranche, ...prev.payments],
      properties: prev.properties.map((p) =>
        p.id === booking.propertyId
          ? { ...p, status: booking.status === 'Cancelled' ? 'Available' : 'Reserved' }
          : p
      ),
      units: prev.units.map((u) => (u.id === booking.unitId ? { ...u, status: 'Booked' } : u)),
      deals: prev.deals.map((d) =>
        d.id === booking.dealId ? { ...d, stage: 'Closed Won', probability: 100 } : d
      ),
      activities: appendActivity(prev, {
        type: 'Booking',
        title: `Booking confirmed – ${booking.code}`,
        description: `Property reserved and initial payment schedule generated.`,
        relatedType: 'booking',
        relatedId: booking.id,
      }),
    }));
    toast.success('Booking created and property availability updated');
    return booking;
  }, [appendActivity]);

  const updateBookingStatus = useCallback((bookingId, status) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      return {
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
        properties: prev.properties.map((p) =>
          p.id === target.propertyId
            ? {
                ...p,
                status:
                  status === 'Converted to Sale'
                    ? 'Sold'
                    : status === 'Cancelled'
                    ? 'Available'
                    : 'Reserved',
              }
            : p
        ),
      };
    });
    toast.success(`Booking marked ${status}`);
  }, []);

  const recordPayment = useCallback((paymentId, { amountPaid, method, reference }) => {
    setState((prev) => {
      const target = prev.payments.find((p) => p.id === paymentId);
      if (!target) return prev;
      const numericPaid = Number(amountPaid);
      const nextStatus =
        numericPaid >= target.expectedAmount ? 'Paid' : numericPaid > 0 ? 'Partially Paid' : target.status;

      return {
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                amount: numericPaid,
                method: method || p.method,
                reference: reference || p.reference,
                status: nextStatus,
                receivedAt: new Date().toISOString(),
              }
            : p
        ),
        activities: appendActivity(prev, {
          type: 'Payment',
          title: `Payment marked ${nextStatus} – ${target.invoiceNumber}`,
          description: `Payment entry recorded for ${target.type}.`,
          relatedType: 'booking',
          relatedId: target.bookingId,
        }),
      };
    });
    toast.success('Payment marked as received');
  }, [appendActivity]);

  const createPaymentInvoice = useCallback((payload) => {
    const payment = {
      id: uid('pay'),
      invoiceNumber: `INV-2026-${String(Math.floor(500 + Math.random() * 499))}`,
      receivedAt: payload.status === 'Paid' ? new Date().toISOString() : '',
      ...payload,
    };
    setState((prev) => ({
      ...prev,
      payments: [payment, ...prev.payments],
      activities: appendActivity(prev, {
        type: 'Invoice',
        title: `Invoice generated – ${payment.invoiceNumber}`,
        description: `${payment.type} created for booking.`,
        relatedType: 'booking',
        relatedId: payment.bookingId,
      }),
    }));
    toast.success(`Invoice ${payment.invoiceNumber} created`);
    return payment;
  }, [appendActivity]);

  const updateCommission = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      commissions: prev.commissions.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      activities: appendActivity(prev, {
        type: 'Commission',
        title: `Commission updated`,
        description: updates.paymentStatus === 'Paid'
          ? 'Commission marked paid.'
          : `Commission approval set to ${updates.approvalStatus || 'updated'}.`,
        relatedType: 'commission',
        relatedId: id,
      }),
    }));
    toast.success('Commission record updated');
  }, [appendActivity]);

  // --- BROKERS ---
  const createBroker = useCallback((payload) => {
    const broker = {
      id: uid('brk'),
      code: `BRK-${(payload.city || 'IND').slice(0, 3).toUpperCase()}-${String(Math.floor(10 + Math.random() * 89))}`,
      status: 'Active',
      ...payload,
    };
    setState((prev) => ({ ...prev, brokers: [broker, ...prev.brokers] }));
    toast.success('Broker partner added');
    return broker;
  }, []);

  const updateBroker = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      brokers: prev.brokers.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    }));
    toast.success('Broker updated');
  }, []);

  // --- DOCUMENTS ---
  const createDocument = useCallback((payload) => {
    const doc = {
      id: uid('doc'),
      code: `DOC-2026-${String(Math.floor(100 + Math.random() * 899))}`,
      uploadedAt: new Date().toISOString().slice(0, 10),
      uploadedBy: activeUser?.name || 'System',
      status: 'Active',
      ...payload,
    };
    setState((prev) => ({ ...prev, documents: [doc, ...prev.documents] }));
    toast.success('Document uploaded');
    return doc;
  }, [activeUser]);

  const deleteDocument = useCallback((id) => {
    setState((prev) => ({ ...prev, documents: prev.documents.filter((d) => d.id !== id) }));
    toast.success('Document removed');
  }, []);

  // --- ACTIVITIES & NOTIFICATIONS ---
  const createActivity = useCallback((payload) => {
    const act = {
      id: uid('act'),
      timestamp: new Date().toISOString(),
      actorName: activeUser?.name || 'System',
      completed: payload.completed ?? false,
      ...payload,
    };
    setState((prev) => ({ ...prev, activities: [act, ...prev.activities] }));
    toast.success('Activity logged');
    return act;
  }, [activeUser]);

  const toggleActivityComplete = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => (a.id === id ? { ...a, completed: !a.completed } : a)),
    }));
    toast.success('Task status updated');
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
  }, []);

  // --- USERS, ROLES & SETTINGS ---
  const inviteUser = useCallback((payload) => {
    const trimmedEmail = (payload.email || '').trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      toast.error('A user with this email already exists');
      return null;
    }
    const user = {
      id: uid('usr'),
      status: 'Active',
      joinedAt: new Date().toISOString().slice(0, 10),
      monthlyTarget: 20000000,
      password: payload.password || 'skyvista2026',
      ...payload,
    };
    setState((prev) => ({ ...prev, users: [...prev.users, user] }));
    toast.success(`User ${user.name} created`);
    return user;
  }, [state.users]);

  const updateUser = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
    }));
    toast.success('User profile updated');
  }, []);

  const deleteUser = useCallback((id) => {
    if (id === state.activeUserId) {
      toast.error('Cannot delete the currently signed-in user');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== id),
    }));
    toast.success('User removed');
  }, [state.activeUserId]);

  const toggleRolePermission = useCallback((roleId, moduleId, action) => {
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((r) => {
        if (r.id !== roleId) return r;
        const current = r.permissions[moduleId] || [];
        const next = current.includes(action)
          ? current.filter((a) => a !== action)
          : [...current, action];
        return {
          ...r,
          permissions: { ...r.permissions, [moduleId]: next },
        };
      }),
    }));
    toast.success('Role permission updated');
  }, []);

  const toggleRoleRoute = useCallback((roleId, routePath) => {
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((r) => {
        if (r.id !== roleId) return r;
        const hidden = r.hiddenRoutes || [];
        const next = hidden.includes(routePath)
          ? hidden.filter((p) => p !== routePath)
          : [...hidden, routePath];
        return { ...r, hiddenRoutes: next };
      }),
    }));
    toast.success('Route visibility updated');
  }, []);

  const toggleRoleRouteAction = useCallback((roleId, routePath, moduleId, action) => {
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((r) => {
        if (r.id !== roleId) return r;
        const routePerms = r.routePermissions || {};
        const hidden = r.hiddenRoutes || [];
        const base = Array.isArray(routePerms[routePath])
          ? routePerms[routePath]
          : r.permissions?.[moduleId] || [];
        const current = hidden.includes(routePath) ? base.filter((a) => a !== 'view') : base;
        const next = current.includes(action)
          ? current.filter((a) => a !== action)
          : [...current, action];
        const nextHidden =
          action === 'view'
            ? next.includes('view')
              ? hidden.filter((p) => p !== routePath)
              : hidden.includes(routePath)
              ? hidden
              : [...hidden, routePath]
            : hidden;
        return {
          ...r,
          hiddenRoutes: nextHidden,
          routePermissions: { ...routePerms, [routePath]: next },
        };
      }),
    }));
    toast.success('Permission updated');
  }, []);

  const toggleUserRouteAction = useCallback((userId, routePath, moduleId, action) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== userId) return u;
        const role = prev.roles.find((r) => r.id === u.roleId);
        const routePerms = u.routePermissions || {};
        const current = Array.isArray(routePerms[routePath])
          ? routePerms[routePath]
          : getEffectiveRouteActions(role, routePath, moduleId);
        const next = current.includes(action)
          ? current.filter((a) => a !== action)
          : [...current, action];
        return {
          ...u,
          routePermissions: { ...routePerms, [routePath]: next },
        };
      }),
    }));
    toast.success('User permission updated');
  }, [getEffectiveRouteActions]);

  const resetUserRoutePermissions = useCallback((userId) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== userId) return u;
        const { routePermissions: _removed, ...rest } = u;
        return rest;
      }),
    }));
    toast.success('Reset to role defaults');
  }, []);

  const updateSettings = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
    toast.success('Workspace settings saved');
  }, []);

  const createQuotation = useCallback((payload) => {
    const record = {
      id: uid('qt'),
      code: `QT-2026-${Math.floor(510 + Math.random() * 480)}`,
      status: 'Draft',
      ...payload,
    };
    setState((prev) => ({ ...prev, quotations: [record, ...(prev.quotations || [])] }));
    toast.success(`Quotation ${record.code} created`);
    return record;
  }, []);

  const updateQuotation = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      quotations: (prev.quotations || []).map((q) => (q.id === id ? { ...q, ...updates } : q)),
    }));
    toast.success('Quotation updated');
  }, []);

  const createLoan = useCallback((payload) => {
    const record = {
      id: uid('ln'),
      code: `LN-2026-${Math.floor(110 + Math.random() * 880)}`,
      status: 'Applied',
      ...payload,
    };
    setState((prev) => ({ ...prev, loans: [record, ...(prev.loans || [])] }));
    toast.success(`Loan ${record.code} added`);
    return record;
  }, []);

  const updateLoan = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      loans: (prev.loans || []).map((l) => (l.id === id ? { ...l, ...updates } : l)),
    }));
    toast.success('Loan status updated');
  }, []);

  const createHandover = useCallback((payload) => {
    const record = {
      id: uid('ho'),
      code: `HO-2026-${Math.floor(210 + Math.random() * 780)}`,
      status: 'Snagging',
      snagItemsOpen: 0,
      nocCleared: false,
      ...payload,
    };
    setState((prev) => ({ ...prev, handovers: [record, ...(prev.handovers || [])] }));
    toast.success(`Handover ${record.code} created`);
    return record;
  }, []);

  const updateHandover = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      handovers: (prev.handovers || []).map((h) => (h.id === id ? { ...h, ...updates } : h)),
    }));
    toast.success('Handover updated');
  }, []);

  const createCampaign = useCallback((payload) => {
    const record = {
      id: uid('cmp'),
      status: 'Active',
      spent: 0,
      ...payload,
    };
    setState((prev) => ({ ...prev, campaigns: [record, ...(prev.campaigns || [])] }));
    toast.success(`Campaign "${record.name}" launched`);
    return record;
  }, []);

  const updateCampaign = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      campaigns: (prev.campaigns || []).map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    toast.success('Campaign updated');
  }, []);

  // --- DERIVED METRICS (100% connected to records) ---
  const metrics = useMemo(() => {
    const totalProperties = state.properties.length;
    const availableProperties = state.properties.filter((p) => p.status === 'Available').length;
    const activeLeads = state.leads.filter((l) => l.status !== 'Converted' && l.status !== 'Lost').length;
    const qualifiedLeads = state.leads.filter((l) =>
      ['Qualified', 'Site Visit Scheduled', 'Negotiation', 'Converted'].includes(l.status)
    ).length;
    const activeDealsList = state.deals.filter((d) => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost');
    const activeDeals = activeDealsList.length;
    const openPipelineValue = activeDealsList.reduce((acc, d) => acc + (Number(d.value) || 0), 0);
    const closedWonDeals = state.deals.filter((d) => d.stage === 'Closed Won');
    const closedWonValue = closedWonDeals.reduce((acc, d) => acc + (Number(d.value) || 0), 0);
    const totalCollected = state.payments
      .filter((p) => p.status === 'Paid' || p.status === 'Partially Paid')
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const totalExpected = state.payments.reduce((acc, p) => acc + (Number(p.expectedAmount) || 0), 0);
    const totalOutstanding = Math.max(0, totalExpected - totalCollected);
    const overduePaymentsCount = state.payments.filter((p) => p.status === 'Overdue').length;
    const upcomingVisits = state.siteVisits.filter(
      (v) => v.status === 'Scheduled' || v.status === 'Confirmed' || v.status === 'Rescheduled'
    ).length;
    const confirmedVisits = state.siteVisits.filter((v) => v.status === 'Confirmed').length;
    const pendingFollowUps = state.activities.filter((a) => !a.completed).length;
    const conversionRate = state.deals.length
      ? Math.round((closedWonDeals.length / state.deals.length) * 100)
      : 0;

    // Pipeline distribution from live deals
    const pipelineStages = DEAL_STAGES.filter((s) => s.id !== 'Closed Lost').map((stage) => {
      const stageDeals = state.deals.filter((d) => d.stage === stage.id);
      const total = Math.max(1, state.deals.filter((d) => d.stage !== 'Closed Lost').length);
      return {
        ...stage,
        count: stageDeals.length,
        value: stageDeals.reduce((sum, d) => sum + (Number(d.value) || 0), 0),
        percent: Math.round((stageDeals.length / total) * 100),
      };
    });

    return {
      totalProperties,
      availableProperties,
      activeLeads,
      qualifiedLeads,
      activeDeals,
      openPipelineValue,
      closedWonCount: closedWonDeals.length,
      closedWonValue,
      totalCollected,
      totalOutstanding,
      overduePaymentsCount,
      upcomingVisits,
      confirmedVisits,
      pendingFollowUps,
      conversionRate,
      pipelineStages,
    };
  }, [state.properties, state.leads, state.deals, state.payments, state.siteVisits, state.activities]);

  const value = useMemo(
    () => ({
      ...state,
      activeUser,
      activeRole,
      can,
      canAccessRoute,
      metrics,
      switchActiveUser,
      loginUser,
      registerUser,
      logoutUser,
      resetDemoData,
      createLead,
      updateLead,
      deleteLead,
      convertLead,
      createContact,
      updateContact,
      deleteContact,
      createCompany,
      updateCompany,
      deleteCompany,
      createProperty,
      updateProperty,
      deleteProperty,
      createOwner,
      updateOwner,
      createProject,
      updateUnitStatus,
      createDeal,
      updateDeal,
      deleteDeal,
      createSiteVisit,
      updateSiteVisit,
      createBooking,
      updateBookingStatus,
      recordPayment,
      createPaymentInvoice,
      updateCommission,
      createBroker,
      updateBroker,
      createDocument,
      deleteDocument,
      createActivity,
      toggleActivityComplete,
      markAllNotificationsRead,
      markNotificationRead,
      inviteUser,
      updateUser,
      deleteUser,
      toggleRolePermission,
      toggleRoleRoute,
      toggleRoleRouteAction,
      getEffectiveRouteActions,
      getEffectiveUserRouteActions,
      toggleUserRouteAction,
      resetUserRoutePermissions,
      updateSettings,
      createQuotation,
      updateQuotation,
      createLoan,
      updateLoan,
      createHandover,
      updateHandover,
      createCampaign,
      updateCampaign,
    }),
    [
      state,
      activeUser,
      activeRole,
      can,
      canAccessRoute,
      metrics,
      switchActiveUser,
      loginUser,
      registerUser,
      logoutUser,
      resetDemoData,
      createLead,
      updateLead,
      deleteLead,
      convertLead,
      createContact,
      updateContact,
      deleteContact,
      createCompany,
      updateCompany,
      deleteCompany,
      createProperty,
      updateProperty,
      deleteProperty,
      createOwner,
      updateOwner,
      createProject,
      updateUnitStatus,
      createDeal,
      updateDeal,
      deleteDeal,
      createSiteVisit,
      updateSiteVisit,
      createBooking,
      updateBookingStatus,
      recordPayment,
      createPaymentInvoice,
      updateCommission,
      createBroker,
      updateBroker,
      createDocument,
      deleteDocument,
      createActivity,
      toggleActivityComplete,
      markAllNotificationsRead,
      markNotificationRead,
      inviteUser,
      updateUser,
      deleteUser,
      toggleRolePermission,
      toggleRoleRoute,
      toggleRoleRouteAction,
      getEffectiveRouteActions,
      getEffectiveUserRouteActions,
      toggleUserRouteAction,
      resetUserRoutePermissions,
      updateSettings,
      createQuotation,
      updateQuotation,
      createLoan,
      updateLoan,
      createHandover,
      updateHandover,
      createCampaign,
      updateCampaign,
    ]
  );

  return <CRMContext.Provider value={value}>{children}</CRMContext.Provider>;
}

export { useCRM };
