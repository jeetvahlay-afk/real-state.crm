import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  BedDouble,
  Edit2,
  Eye,
  LayoutGrid,
  List,
  MapPin,
  Maximize2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import {
  CITIES,
  PROPERTY_AVAILABILITY,
  PROPERTY_CATEGORIES,
  PROPERTY_TYPES,
} from '../../constants/crmConfig';
import { formatArea, formatINR, formatINRCompact } from '../../utils/formatters';

const PROPERTY_IMAGE_OPTIONS = [
  { label: 'Luxury Villa Exterior', url: '/images/prop-villa-1.jpg' },
  { label: 'Modern Apartment Tower', url: '/images/prop-apt-1.jpg' },
  { label: 'Commercial Office Plaza', url: '/images/prop-office-1.jpg' },
  { label: 'Skyline Penthouse Interior', url: '/images/prop-penthouse-1.jpg' },
  { label: 'Contemporary Courtyard Villa', url: '/images/prop-villa-2.jpg' },
  { label: 'New Development Tower', url: '/images/prop-construction-1.jpg' },
];

export default function PropertiesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    properties,
    owners,
    users,
    can,
    createProperty,
    updateProperty,
    deleteProperty,
  } = useCRM();

  const [viewMode, setViewMode] = useState('grid'); // grid | table
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProp, setEditingProp] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    if (searchParams.get('create') === '1') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return properties.filter((p) => {
      if (cityFilter !== 'All' && p.city !== cityFilter) return false;
      if (typeFilter !== 'All' && p.type !== typeFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
      );
    });
  }, [properties, query, cityFilter, typeFilter, statusFilter]);

  if (!can('properties', 'view')) {
    return <AccessRestricted moduleName="Properties" />;
  }

  function openCreateModal() {
    setEditingProp(null);
    reset({
      title: '',
      subtitle: '',
      category: 'Residential',
      type: 'Apartment',
      transactionType: 'Sale',
      status: 'Available',
      price: 14500000,
      city: 'Ahmedabad',
      locality: 'SG Highway',
      address: '',
      areaSqFt: 1950,
      bedrooms: 3,
      bathrooms: 3,
      parking: 2,
      furnishing: 'Semi-Furnished',
      ownerId: owners[0]?.id || '',
      assignedAgentId: users[2]?.id || users[0]?.id || '',
      imageUrl: PROPERTY_IMAGE_OPTIONS[1].url,
      description: '',
    });
    setModalOpen(true);
  }

  function openEditModal(prop) {
    setEditingProp(prop);
    reset({
      ...prop,
    });
    setModalOpen(true);
  }

  const onSubmit = (values) => {
    const payload = {
      ...values,
      price: Number(values.price) || 0,
      areaSqFt: Number(values.areaSqFt) || 0,
      bedrooms: Number(values.bedrooms) || 0,
      bathrooms: Number(values.bathrooms) || 0,
      parking: Number(values.parking) || 0,
      gallery: [values.imageUrl, '/images/prop-penthouse-1.jpg'],
    };
    if (editingProp) {
      updateProperty(editingProp.id, payload);
    } else {
      createProperty(payload);
    }
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'title',
      label: 'Property',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.imageUrl}
            alt={row.title}
            className="h-10 w-14 shrink-0 rounded-lg object-cover border border-[#E7ECF2]"
          />
          <div>
            <div className="font-semibold text-[#172B45]">{row.title}</div>
            <div className="text-[11px] text-[#758397]">
              {row.code} · {row.locality}, {row.city}
            </div>
          </div>
        </div>
      ),
    },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'transactionType', label: 'Listing', sortable: true },
    {
      key: 'areaSqFt',
      label: 'Area',
      sortable: true,
      align: 'right',
      render: (row) => <span>{formatArea(row.areaSqFt)}</span>,
    },
    {
      key: 'price',
      label: 'Price',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-[#102B46]">
          {row.transactionType === 'Rent'
            ? `${formatINR(row.price)} / Mo`
            : formatINRCompact(row.price)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Availability',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => navigate(`/properties/${row.id}`)}
            className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#078C91]"
          >
            <Eye className="h-4 w-4" />
          </button>
          {can('properties', 'edit') && (
            <button
              type="button"
              onClick={() => openEditModal(row)}
              className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#172B45]"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {can('properties', 'delete') && (
            <button
              type="button"
              onClick={() => setDeleteTarget(row)}
              className="rounded-md p-1.5 text-[#758397] hover:bg-[#E45B5B]/10 hover:text-[#E45B5B]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Property Inventory"
        breadcrumbs={[{ label: 'Property Operations', to: '/dashboard' }, { label: 'Properties' }]}
        actions={
          <>
            <div className="inline-flex rounded-lg border border-[#E7ECF2] bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                  viewMode === 'grid' ? 'bg-[#078C91] text-white' : 'text-[#758397]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                  viewMode === 'table' ? 'bg-[#078C91] text-white' : 'text-[#758397]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Table
              </button>
            </div>
            {can('properties', 'create') && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
              >
                <Plus className="h-4 w-4" />
                Add Property
              </button>
            )}
          </>
        }
      />

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E7ECF2] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, code, locality, or city..."
            className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/60 pl-9 pr-3 text-xs focus:border-[#078C91] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs"
        >
          <option value="All">All Cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs"
        >
          <option value="All">All Types</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs"
        >
          <option value="All">All Availability</option>
          {PROPERTY_AVAILABILITY.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Grid or Table */}
      {viewMode === 'table' ? (
        <DataTable
          data={filtered}
          columns={columns}
          onRowClick={(row) => navigate(`/properties/${row.id}`)}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No properties match your filters"
          description="Try clearing city, type, or availability filters."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCityFilter('All');
                setTypeFilter('All');
                setStatusFilter('All');
              }}
              className="rounded-lg border border-[#E7ECF2] px-3.5 py-2 text-xs font-semibold"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((prop) => (
            <div
              key={prop.id}
              onClick={() => navigate(`/properties/${prop.id}`)}
              className="group cursor-pointer overflow-hidden rounded-xl border border-[#E7ECF2] bg-white shadow-[0_1px_2px_rgba(16,43,70,0.03)] hover:border-[#078C91]/40 hover:shadow-md transition-all flex flex-col"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#F5F7FA]">
                <img
                  src={prop.imageUrl}
                  alt={prop.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-2.5 top-2.5 rounded-md bg-[#102B46]/80 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                  {prop.type}
                </span>
                <div className="absolute right-2.5 top-2.5">
                  <StatusBadge
                    status={
                      prop.status === 'Available'
                        ? prop.transactionType === 'Rent'
                          ? 'For Rent'
                          : 'For Sale'
                        : prop.status
                    }
                    size="xs"
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="text-[11px] font-medium text-[#758397]">{prop.code}</div>
                  <h3 className="mt-0.5 truncate font-display text-sm font-bold text-[#172B45]">
                    {prop.title}
                  </h3>
                  <div className="mt-1 flex items-center gap-1 text-xs text-[#758397]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#078C91]" />
                    <span className="truncate">
                      {prop.locality}, {prop.city}
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-[#E7ECF2]">
                  <div className="flex items-baseline justify-between">
                    <div className="font-display text-base font-bold text-[#102B46] tabular-nums">
                      {prop.transactionType === 'Rent'
                        ? `${formatINR(prop.price)} / Mo`
                        : formatINRCompact(prop.price)}
                    </div>
                    <span className="text-[11px] font-medium text-[#758397]">
                      {prop.transactionType}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#758397]">
                    <div className="flex items-center gap-3">
                      {prop.bedrooms > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5" />
                          {prop.bedrooms} BHK
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 className="h-3 w-3" />
                        {formatArea(prop.areaSqFt)}
                      </span>
                    </div>
                    {can('properties', 'edit') && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(prop);
                        }}
                        className="rounded p-1 hover:bg-[#F5F7FA] hover:text-[#078C91]"
                        title="Edit property"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Property Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProp ? `Edit ${editingProp.title}` : 'Add New Property'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Property Title *</label>
              <input
                {...register('title', { required: true })}
                placeholder="e.g., Skyview 4 BHK Penthouse"
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Subtitle</label>
              <input
                {...register('subtitle')}
                placeholder="e.g., East-Facing Corner Residence"
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Category</label>
              <select
                {...register('category')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {PROPERTY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Property Type</label>
              <select
                {...register('type')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Transaction</label>
              <select
                {...register('transactionType')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                <option value="Sale">Sale</option>
                <option value="Rent">Rent</option>
                <option value="Lease">Lease</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Availability Status</label>
              <select
                {...register('status')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {PROPERTY_AVAILABILITY.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Price (INR) *</label>
              <input
                type="number"
                required
                {...register('price')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Area (Sq.Ft) *</label>
              <input
                type="number"
                required
                {...register('areaSqFt')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">City</label>
              <select
                {...register('city')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Locality *</label>
              <input
                required
                {...register('locality')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Bedrooms</label>
              <input
                type="number"
                {...register('bedrooms')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Property Photo</label>
              <select
                {...register('imageUrl')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {PROPERTY_IMAGE_OPTIONS.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Property Owner</label>
              <select
                {...register('ownerId')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Assigned Advisor</label>
              <select
                {...register('assignedAgentId')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Address</label>
              <input
                {...register('address')}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Description</label>
              <textarea
                rows={3}
                {...register('description')}
                className="w-full rounded-lg border border-[#E7ECF2] p-3 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#E7ECF2] pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#E7ECF2] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              {editingProp ? 'Save Changes' : 'Create Property'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteProperty(deleteTarget.id)}
        title="Delete Property"
        message={`Remove ${deleteTarget?.title} (${deleteTarget?.code}) from inventory?`}
      />
    </div>
  );
}
