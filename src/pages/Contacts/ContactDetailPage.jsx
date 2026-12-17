import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Mail, MapPin, Phone } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { useCRM } from '../../context/CRMContext';
import { formatDateTime, formatINRCompact, getInitials } from '../../utils/formatters';

export default function ContactDetailPage() {
  const { contactId } = useParams();
  const navigate = useNavigate();
  const { contacts, companies, deals, bookings, siteVisits, properties } = useCRM();

  const contact = contacts.find((c) => c.id === contactId);
  if (!contact) {
    return (
      <div className="rounded-xl border border-[#E7ECF2] bg-white p-10 text-center">
        <p className="text-sm font-semibold text-[#172B45]">Contact not found</p>
        <button
          type="button"
          onClick={() => navigate('/contacts')}
          className="mt-4 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Contacts
        </button>
      </div>
    );
  }

  const company = companies.find((c) => c.id === contact.companyId);
  const relatedDeals = deals.filter((d) => d.contactId === contact.id);
  const relatedBookings = bookings.filter((b) => b.contactId === contact.id);
  const relatedVisits = siteVisits.filter((v) => v.contactId === contact.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={contact.name}
        subtitle={`${contact.types.join(', ')} · ${contact.city}`}
        breadcrumbs={[{ label: 'Contacts', to: '/contacts' }, { label: contact.name }]}
        actions={
          <button
            type="button"
            onClick={() => navigate('/contacts')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7ECF2] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#102B46] text-sm font-bold text-white">
                {getInitials(contact.name)}
              </div>
              <div>
                <div className="font-display text-base font-bold text-[#172B45]">{contact.name}</div>
                <div className="text-xs text-[#758397]">{company?.name || 'Individual Client'}</div>
              </div>
            </div>
            <div className="space-y-2 border-t border-[#E7ECF2] pt-3 text-xs">
              <div className="flex items-center gap-2 text-[#172B45]">
                <Phone className="h-4 w-4 text-[#078C91]" />
                {contact.phone}
              </div>
              <div className="flex items-center gap-2 text-[#172B45]">
                <Mail className="h-4 w-4 text-[#078C91]" />
                {contact.email || '—'}
              </div>
              <div className="flex items-center gap-2 text-[#172B45]">
                <MapPin className="h-4 w-4 text-[#078C91]" />
                {contact.address || contact.city}
              </div>
              {company && (
                <div className="flex items-center gap-2 text-[#172B45]">
                  <Building2 className="h-4 w-4 text-[#078C91]" />
                  {company.name}
                </div>
              )}
            </div>
            {contact.notes && (
              <div className="rounded-lg bg-[#F5F7FA] p-3 text-xs text-[#172B45]">
                {contact.notes}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-[#172B45]">
              Related Deals ({relatedDeals.length})
            </h3>
            <div className="mt-3 space-y-2.5">
              {relatedDeals.length === 0 ? (
                <p className="text-xs text-[#758397]">No deals linked to this contact.</p>
              ) : (
                relatedDeals.map((d) => {
                  const prop = properties.find((p) => p.id === d.propertyId);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => navigate(`/deals/${d.id}`)}
                      className="flex w-full items-center justify-between rounded-lg border border-[#E7ECF2] p-3 text-left hover:bg-[#F5F7FA]"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#172B45]">{d.title}</div>
                        <div className="text-[11px] text-[#758397]">
                          {prop?.title || 'Property'} · {d.stage}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#102B46]">
                        {formatINRCompact(d.value)}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
              <h3 className="font-display text-sm font-semibold text-[#172B45]">
                Bookings ({relatedBookings.length})
              </h3>
              <div className="mt-3 space-y-2">
                {relatedBookings.length === 0 ? (
                  <p className="text-xs text-[#758397]">No bookings recorded.</p>
                ) : (
                  relatedBookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7ECF2] p-2.5"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#172B45]">{b.code}</div>
                        <div className="text-[11px] text-[#758397]">
                          {formatINRCompact(b.agreedValue)}
                        </div>
                      </div>
                      <StatusBadge status={b.status} size="xs" />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
              <h3 className="font-display text-sm font-semibold text-[#172B45]">
                Site Visits ({relatedVisits.length})
              </h3>
              <div className="mt-3 space-y-2">
                {relatedVisits.length === 0 ? (
                  <p className="text-xs text-[#758397]">No site visits recorded.</p>
                ) : (
                  relatedVisits.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7ECF2] p-2.5"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#172B45]">{v.title}</div>
                        <div className="text-[11px] text-[#758397]">
                          {formatDateTime(v.scheduledAt)}
                        </div>
                      </div>
                      <StatusBadge status={v.status} size="xs" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
