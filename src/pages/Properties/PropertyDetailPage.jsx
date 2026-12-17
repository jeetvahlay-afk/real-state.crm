import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  FileText,
  MapPin,
  Maximize2,
  User,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { useCRM } from '../../context/CRMContext';
import { PROPERTY_AVAILABILITY } from '../../constants/crmConfig';
import { formatArea, formatINR, formatINRCompact } from '../../utils/formatters';

export default function PropertyDetailPage() {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const {
    properties,
    owners,
    users,
    leads,
    documents,
    deals,
    updateProperty,
  } = useCRM();

  const property = properties.find((p) => p.id === propertyId);
  const [activeImage, setActiveImage] = useState(property?.imageUrl || '');

  if (!property) {
    return (
      <div className="rounded-xl border border-[#E7ECF2] bg-white p-10 text-center">
        <p className="text-sm font-semibold text-[#172B45]">Property not found</p>
        <button
          type="button"
          onClick={() => navigate('/properties')}
          className="mt-4 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Properties
        </button>
      </div>
    );
  }

  const gallery = property.gallery?.length ? property.gallery : [property.imageUrl];
  const displayImage = activeImage || gallery[0];
  const owner = owners.find((o) => o.id === property.ownerId);
  const agent = users.find((u) => u.id === property.assignedAgentId);
  const relatedLeads = leads.filter((l) => l.interestedPropertyIds.includes(property.id));
  const relatedDeals = deals.filter((d) => d.propertyId === property.id);
  const relatedDocs = documents.filter(
    (d) => d.relatedType === 'Property' && d.relatedId === property.id
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={property.title}
        subtitle={`${property.code} · ${property.locality}, ${property.city}`}
        breadcrumbs={[{ label: 'Properties', to: '/properties' }, { label: property.code }]}
        actions={
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7ECF2] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Main Column */}
        <div className="space-y-5 lg:col-span-8">
          {/* Gallery */}
          <div className="overflow-hidden rounded-2xl border border-[#E7ECF2] bg-white p-4">
            <div className="aspect-[16/9] overflow-hidden rounded-xl bg-[#F5F7FA]">
              <img
                src={displayImage}
                alt={property.title}
                className="h-full w-full object-cover"
              />
            </div>
            {gallery.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto">
                {gallery.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      displayImage === img ? 'border-[#078C91]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Specifications & Description */}
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#172B45]">
              Specifications & Overview
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg bg-[#F5F7FA] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#758397]">
                  <Maximize2 className="h-3.5 w-3.5 text-[#078C91]" />
                  Area
                </div>
                <div className="mt-1 text-sm font-bold text-[#172B45]">
                  {formatArea(property.areaSqFt)}
                </div>
              </div>
              <div className="rounded-lg bg-[#F5F7FA] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#758397]">
                  <BedDouble className="h-3.5 w-3.5 text-[#078C91]" />
                  Bedrooms
                </div>
                <div className="mt-1 text-sm font-bold text-[#172B45]">
                  {property.bedrooms ? `${property.bedrooms} BHK` : 'Commercial / Plot'}
                </div>
              </div>
              <div className="rounded-lg bg-[#F5F7FA] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#758397]">
                  <Bath className="h-3.5 w-3.5 text-[#078C91]" />
                  Bathrooms
                </div>
                <div className="mt-1 text-sm font-bold text-[#172B45]">
                  {property.bathrooms || '—'}
                </div>
              </div>
              <div className="rounded-lg bg-[#F5F7FA] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#758397]">
                  <Car className="h-3.5 w-3.5 text-[#078C91]" />
                  Parking
                </div>
                <div className="mt-1 text-sm font-bold text-[#172B45]">
                  {property.parking ? `${property.parking} Bays` : 'Open'}
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#5B6B7F]">{property.description}</p>

            {property.amenities?.length > 0 && (
              <div>
                <div className="mb-2 text-xs font-semibold text-[#172B45]">Key Amenities</div>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((am) => (
                    <span
                      key={am}
                      className="rounded-md border border-[#E7ECF2] bg-[#F5F7FA] px-2.5 py-1 text-xs font-medium text-[#102B46]"
                    >
                      {am}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Related Leads & Deals */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
              <h3 className="font-display text-sm font-semibold text-[#172B45]">
                Interested Leads ({relatedLeads.length})
              </h3>
              <div className="mt-3 space-y-2">
                {relatedLeads.length === 0 ? (
                  <p className="text-xs text-[#758397]">No active inquiries linked yet.</p>
                ) : (
                  relatedLeads.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => navigate(`/leads/${l.id}`)}
                      className="flex w-full items-center justify-between rounded-lg border border-[#E7ECF2] p-2.5 text-left hover:bg-[#F5F7FA]"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#172B45]">{l.name}</div>
                        <div className="text-[11px] text-[#758397]">{l.phone}</div>
                      </div>
                      <StatusBadge status={l.status} size="xs" />
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
              <h3 className="font-display text-sm font-semibold text-[#172B45]">
                Property Documents ({relatedDocs.length})
              </h3>
              <div className="mt-3 space-y-2">
                {relatedDocs.length === 0 ? (
                  <p className="text-xs text-[#758397]">No files uploaded for this property.</p>
                ) : (
                  relatedDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7ECF2] p-2.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="h-4 w-4 shrink-0 text-[#078C91]" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-[#172B45]">
                            {doc.name}
                          </div>
                          <div className="text-[10px] text-[#758397]">{doc.category}</div>
                        </div>
                      </div>
                      <StatusBadge status={doc.status} size="xs" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Summary Column */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={property.status} />
              <span className="text-xs font-semibold text-[#758397]">
                {property.category} · {property.transactionType}
              </span>
            </div>

            <div>
              <div className="text-xs text-[#758397]">Listed Price</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#102B46] tabular-nums">
                {property.transactionType === 'Rent'
                  ? `${formatINR(property.price)} / Month`
                  : formatINR(property.price)}
              </div>
              {property.transactionType !== 'Rent' && (
                <div className="text-xs font-medium text-[#078C91]">
                  {formatINRCompact(property.price)}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#758397]">
                Availability Status
              </label>
              <select
                value={property.status}
                onChange={(e) => updateProperty(property.id, { status: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA] px-3 text-xs font-semibold"
              >
                {PROPERTY_AVAILABILITY.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 border-t border-[#E7ECF2] pt-3 text-xs">
              <div className="flex items-start gap-2 text-[#172B45]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#078C91]" />
                <span>{property.address}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[#758397]">Furnishing</span>
                <span className="font-medium text-[#172B45]">{property.furnishing || 'Standard'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#758397]">Active Deals</span>
                <span className="font-semibold text-[#078C91]">{relatedDeals.length}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#172B45]">
              Owner & Assigned Advisor
            </h3>
            <div className="rounded-lg bg-[#F5F7FA] p-3 text-xs space-y-1">
              <div className="text-[11px] font-semibold uppercase text-[#758397]">Owner</div>
              <div className="font-semibold text-[#172B45]">{owner?.name || 'Direct Mandate'}</div>
              <div className="text-[#758397]">{owner?.phone}</div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-[#E7ECF2] p-3 text-xs">
              <User className="h-4 w-4 text-[#078C91]" />
              <div>
                <div className="font-semibold text-[#172B45]">{agent?.name || 'Unassigned'}</div>
                <div className="text-[11px] text-[#758397]">{agent?.title || 'Advisor'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
