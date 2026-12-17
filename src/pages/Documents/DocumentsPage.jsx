import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText, Plus, Search, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { DOCUMENT_CATEGORIES } from '../../constants/crmConfig';
import { formatDate } from '../../utils/formatters';

export default function DocumentsPage() {
  const { documents, properties, can, createDocument, deleteDocument } = useCRM();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    name: '',
    category: DOCUMENT_CATEGORIES[0],
    relatedType: 'Property',
    relatedId: properties[0]?.id || '',
    sizeLabel: '1.4 MB',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((d) => {
      if (catFilter !== 'All' && d.category !== catFilter) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.relatedLabel.toLowerCase().includes(q)
      );
    });
  }, [documents, query, catFilter]);

  if (!can('documents', 'view')) {
    return <AccessRestricted moduleName="Documents" />;
  }

  const handleUpload = (e) => {
    e.preventDefault();
    const prop = properties.find((p) => p.id === form.relatedId);
    createDocument({
      name: form.name.trim() || 'Property_Record_Document.pdf',
      category: form.category,
      relatedType: form.relatedType,
      relatedId: form.relatedId,
      relatedLabel: prop ? `${prop.title} (${prop.code})` : 'Workspace Record',
      sizeLabel: form.sizeLabel,
    });
    setUploadOpen(false);
    setForm((f) => ({ ...f, name: '' }));
  };

  const handleDownload = (doc) => {
    const blob = new Blob(
      [
        `SkyVista Real Estate CRM — Document Record\nCode: ${doc.code}\nFile: ${doc.name}\nCategory: ${doc.category}\nLinked To: ${doc.relatedLabel}\nUploaded By: ${doc.uploadedBy}\nDate: ${doc.uploadedAt}\n`,
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.name.replace(/\.pdf$/i, '') + '.txt';
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${doc.name}`);
  };

  const columns = [
    {
      key: 'name',
      label: 'Document',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#078C91]/10 text-[#078C91]">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <div className="font-semibold text-[#172B45]">{row.name}</div>
            <div className="text-[11px] text-[#758397]">
              {row.code} · {row.sizeLabel}
            </div>
          </div>
        </div>
      ),
    },
    { key: 'category', label: 'Category', sortable: true },
    {
      key: 'relatedLabel',
      label: 'Linked Record',
      render: (row) => <span className="text-xs text-[#172B45]">{row.relatedLabel}</span>,
    },
    { key: 'uploadedBy', label: 'Uploaded By' },
    {
      key: 'uploadedAt',
      label: 'Date',
      sortable: true,
      render: (row) => <span className="text-xs text-[#758397]">{formatDate(row.uploadedAt)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} size="xs" />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            title="Preview"
            onClick={() => setPreviewDoc(row)}
            className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#078C91]"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Download"
            onClick={() => handleDownload(row)}
            className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#172B45]"
          >
            <Download className="h-4 w-4" />
          </button>
          {can('documents', 'delete') && (
            <button
              type="button"
              title="Delete"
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
        title="Document Repository"
        breadcrumbs={[{ label: 'Property Operations', to: '/dashboard' }, { label: 'Documents' }]}
        actions={
          can('documents', 'create') && (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
            >
              <Plus className="h-4 w-4" />
              Upload Document
            </button>
          )
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-[#E7ECF2] bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files by name, code, or linked record..."
            className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/60 pl-9 pr-3 text-xs focus:border-[#078C91] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs"
        >
          <option value="All">All Categories</option>
          {DOCUMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <DataTable data={filtered} columns={columns} />

      {/* Upload Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Document"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="rounded-xl border border-dashed border-[#078C91]/40 bg-[#078C91]/[0.04] p-5 text-center">
            <Upload className="mx-auto h-6 w-6 text-[#078C91]" />
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setForm((f) => ({
                    ...f,
                    name: file.name,
                    sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
                  }));
                }
              }}
              className="mt-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">File Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Bopal_Villa_Sale_Draft.pdf"
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Linked Property</label>
              <select
                value={form.relatedId}
                onChange={(e) => setForm({ ...form, relatedId: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.code})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="rounded-lg border border-[#E7ECF2] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              Save Document
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name || 'Document Preview'}
        subtitle={`${previewDoc?.code} · ${previewDoc?.category}`}
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#E7ECF2] bg-[#F5F7FA] p-6 text-center space-y-2">
              <FileText className="mx-auto h-10 w-10 text-[#078C91]" />
              <div className="text-sm font-semibold text-[#172B45]">{previewDoc.name}</div>
              <div className="text-xs text-[#758397]">
                Linked to {previewDoc.relatedLabel} · Uploaded by {previewDoc.uploadedBy} on{' '}
                {formatDate(previewDoc.uploadedAt)}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownload(previewDoc)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteDocument(deleteTarget.id)}
        title="Delete Document"
        message={`Delete ${deleteTarget?.name}?`}
      />
    </div>
  );
}
