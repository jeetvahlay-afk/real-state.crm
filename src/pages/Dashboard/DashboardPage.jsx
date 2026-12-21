import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart2,
  BedDouble,
  Calendar,
  CalendarCheck,
  CreditCard,
  Handshake,
  Heart,
  Home,
  IndianRupee,
  MapPin,
  Maximize2,
  PhoneCall,
  Plus,
  Users,
  Zap,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import MiniSparkline from '../../components/common/MiniSparkline';
import {
  formatArea,
  formatDate,
  formatINR,
  formatINRCompact,
  formatRelativeSchedule,
  formatTimeAgo,
} from '../../utils/formatters';

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    properties,
    leads,
    deals,
    siteVisits,
    bookings,
    payments,
    contacts,
    activities,
    metrics,
  } = useCRM();

  const [favorites, setFavorites] = useState({});

  const featuredProperties = properties
    .filter((p) => p.featured)
    .concat(properties.filter((p) => !p.featured))
    .slice(0, 3);

  const upcomingSchedule = [...siteVisits]
    .filter((v) => v.status !== 'Cancelled' && v.status !== 'Completed')
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
    .slice(0, 3);

  const recentActivities = activities.slice(0, 4);

  const actionRequiredPayments = useMemo(
    () =>
      payments
        .filter((p) => p.status === 'Overdue' || p.status === 'Pending' || p.status === 'Partially Paid')
        .sort((a, b) => (a.status === 'Overdue' ? -1 : b.status === 'Overdue' ? 1 : 0))
        .slice(0, 4),
    [payments]
  );

  // Derive sparklines directly from real dataset counts/values
  const pipelineSpark = useMemo(
    () => metrics.pipelineStages.map((s) => Math.max(1, s.count)),
    [metrics.pipelineStages]
  );

  const propertySpark = useMemo(() => {
    const cats = ['Residential', 'Commercial', 'Industrial', 'Land'];
    return cats.map((c) => Math.max(1, properties.filter((p) => p.category === c).length));
  }, [properties]);

  const leadSpark = useMemo(() => {
    const stages = ['New', 'Contacted', 'Qualified', 'Site Visit Scheduled', 'Negotiation', 'Converted'];
    return stages.map((st) => Math.max(1, leads.filter((l) => l.status === st).length));
  }, [leads]);

  const paymentSpark = useMemo(
    () => payments.slice(0, 6).map((p) => Math.max(1, Math.round((p.expectedAmount || 100000) / 100000))),
    [payments]
  );

  const visitSpark = useMemo(() => {
    const statuses = ['Scheduled', 'Confirmed', 'Completed', 'Rescheduled'];
    return statuses.map((st) => Math.max(1, siteVisits.filter((v) => v.status === st).length));
  }, [siteVisits]);

  const kpiCards = [
    {
      label: 'Properties',
      value: metrics.totalProperties,
      icon: Home,
      iconBg: 'bg-teal-600/12 text-teal-600',
      sparkColor: 'var(--color-teal-600)',
      sparkData: propertySpark,
      to: '/properties',
    },
    {
      label: 'Active Leads',
      value: metrics.activeLeads,
      icon: Users,
      iconBg: 'bg-info/12 text-info',
      sparkColor: 'var(--color-info)',
      sparkData: leadSpark,
      to: '/leads',
    },
    {
      label: 'Open Deals',
      value: metrics.activeDeals,
      icon: Handshake,
      iconBg: 'bg-warning/15 text-warning-deep',
      sparkColor: 'var(--color-warning)',
      sparkData: pipelineSpark,
      to: '/deals',
    },
    {
      label: 'Closed Revenue',
      value: formatINRCompact(metrics.closedWonValue),
      icon: IndianRupee,
      iconBg: 'bg-teal-600/12 text-teal-600',
      sparkColor: 'var(--color-teal-600)',
      sparkData: paymentSpark,
      to: '/payments',
    },
    {
      label: 'Scheduled Visits',
      value: metrics.upcomingVisits,
      icon: Calendar,
      iconBg: 'bg-purple/12 text-purple',
      sparkColor: 'var(--color-purple)',
      sparkData: visitSpark,
      to: '/site-visits',
    },
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'Lead Inquiry':
        return { Icon: PhoneCall, cls: 'bg-teal-600/12 text-teal-600' };
      case 'Deal Update':
        return { Icon: Handshake, cls: 'bg-warning/15 text-warning-deep' };
      case 'Site Visit':
        return { Icon: CalendarCheck, cls: 'bg-success/12 text-success' };
      case 'Payment':
      case 'Invoice':
        return { Icon: CreditCard, cls: 'bg-info/12 text-info' };
      default:
        return { Icon: Zap, cls: 'bg-purple/12 text-purple' };
    }
  };

  return (
    <div className="space-y-5">
      {/* Compact Single-Row Operational Header */}
      <PageHeader
        title="Overview"
        badge={`${deals.length} deals`}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/leads?create=1')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              New Lead
            </button>
            <button
              type="button"
              onClick={() => navigate('/deals?create=1')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-edge bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              New Deal
            </button>
          </>
        }
      />

      {/* Five Live KPI Cards */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => navigate(card.to)}
              className="group flex items-center justify-between rounded-xl border border-edge bg-surface p-4 text-left shadow-[0_1px_2px_rgba(16,43,70,0.03)] hover:border-teal-600/40 hover:shadow-md transition-all"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                  <span className="truncate text-xs font-medium text-muted">{card.label}</span>
                </div>
                <div className="mt-3">
                  <div className="font-display text-2xl font-bold text-ink tabular-nums">
                    {card.value}
                  </div>
                </div>
              </div>
              <div className="shrink-0 self-end">
                <MiniSparkline data={card.sparkData} color={card.sparkColor} width={62} height={30} />
              </div>
            </button>
          );
        })}
      </section>

      {/* Middle Row: Featured Listings + Sales Pipeline + Upcoming Schedule */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12">
        {/* Active Listings */}
        <div className="md:col-span-2 xl:col-span-5 rounded-2xl border border-edge bg-surface p-5 shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Home className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-[15px] font-semibold text-ink">
                Active Listings
              </h2>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline"
            >
              All Listings
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {featuredProperties.map((prop) => {
              const badgeLabel = prop.transactionType === 'Rent' ? 'For Rent' : 'For Sale';
              const badgeClass =
                prop.transactionType === 'Rent' ? 'bg-info text-white' : 'bg-success text-white';
              const isFav = !!favorites[prop.id];

              return (
                <div
                  key={prop.id}
                  onClick={() => navigate(`/properties/${prop.id}`)}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-edge bg-surface hover:border-teal-600/40 hover:shadow-md transition-all"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-canvas">
                    <img
                      src={prop.imageUrl}
                      alt={prop.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <button
                      type="button"
                      aria-label="Toggle favorite"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFavorites((prev) => ({ ...prev, [prop.id]: !prev[prop.id] }));
                      }}
                      className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-surface/90 text-ink shadow-sm hover:bg-surface"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isFav ? 'fill-danger text-danger' : 'text-muted'
                        }`}
                      />
                    </button>
                    <span
                      className={`absolute right-2 top-2 rounded-md px-2 py-0.5 text-[10px] font-semibold shadow-sm ${badgeClass}`}
                    >
                      {badgeLabel}
                    </span>
                  </div>

                  <div className="p-3">
                    <h3 className="truncate text-[13px] font-semibold text-ink">{prop.title}</h3>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-muted">
                      <MapPin className="h-3 w-3 shrink-0 text-teal-600" />
                      <span className="truncate">{prop.city}</span>
                    </div>
                    <div className="mt-2 font-display text-sm font-bold text-navy-900 tabular-nums">
                      {prop.transactionType === 'Rent'
                        ? `${formatINR(prop.price)} / Mo`
                        : formatINRCompact(prop.price)}
                    </div>
                    <div className="mt-2 flex items-center gap-2.5 border-t border-edge pt-2 text-[11px] text-muted">
                      {prop.bedrooms > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3 w-3" />
                          {prop.bedrooms} BHK
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 className="h-3 w-3" />
                        {formatArea(prop.areaSqFt)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sales Pipeline */}
        <div className="xl:col-span-4 rounded-2xl border border-edge bg-surface p-5 shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-[15px] font-semibold text-ink">
                Pipeline ({metrics.conversionRate}% won)
              </h2>
            </div>
            <Link
              to="/pipeline"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline"
            >
              Kanban Board
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {metrics.pipelineStages.map((stage) => (
              <div key={stage.id} className="grid grid-cols-12 items-center gap-2">
                <div className="col-span-5 flex items-center gap-2 min-w-0">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  <span className="truncate text-xs font-medium text-ink">
                    {stage.label} ({stage.count})
                  </span>
                </div>
                <div className="col-span-5">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-canvas-alt">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(8, stage.percent * 2.2)}%`,
                        maxWidth: '100%',
                        backgroundColor: stage.color,
                      }}
                    />
                  </div>
                </div>
                <div className="col-span-2 text-right text-xs font-semibold text-ink tabular-nums">
                  {stage.percent}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Schedule */}
        <div className="xl:col-span-3 rounded-2xl border border-edge bg-surface p-5 shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-[15px] font-semibold text-ink">
                Upcoming Visits ({metrics.upcomingVisits})
              </h2>
            </div>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline"
            >
              Calendar
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcomingSchedule.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted">
              No visits scheduled.{' '}
              <button
                type="button"
                onClick={() => navigate('/site-visits?create=1')}
                className="font-semibold text-teal-600 hover:underline"
              >
                Schedule visit
              </button>
            </div>
          ) : (
            <div className="relative space-y-4 pl-4 before:absolute before:bottom-3 before:left-[5px] before:top-3 before:w-[1.5px] before:bg-edge">
              {upcomingSchedule.map((visit, idx) => {
                const prop = properties.find((p) => p.id === visit.propertyId);
                const dotColor = idx === 0 ? 'bg-teal-600' : idx === 1 ? 'bg-info' : 'bg-success';
                return (
                  <button
                    key={visit.id}
                    type="button"
                    onClick={() => navigate('/site-visits')}
                    className="relative flex w-full items-start gap-3 text-left group"
                  >
                    <span
                      className={`absolute -left-4 top-2.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${dotColor}`}
                    />
                    <img
                      src={prop?.imageUrl || '/images/prop-apt-1.jpg'}
                      alt={visit.title}
                      className="h-11 w-14 shrink-0 rounded-lg object-cover border border-edge"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-medium text-muted">
                        {formatRelativeSchedule(visit.scheduledAt)}
                      </div>
                      <div className="truncate text-xs font-semibold text-ink group-hover:text-teal-600">
                        {visit.title}
                      </div>
                      <div className="truncate text-[11px] text-muted">{visit.location}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Row: Recent Activities + Collections & Dues Queue */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Recent Activities */}
        <div className="lg:col-span-5 rounded-2xl border border-edge bg-surface p-5 shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-[15px] font-semibold text-ink">
                Recent Activities
              </h2>
            </div>
              <Link
                to="/activities"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline"
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
          </div>

          <div className="divide-y divide-edge">
            {recentActivities.map((act) => {
              const { Icon, cls } = getActivityIcon(act.type);
              return (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${cls}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink">{act.title}</p>
                      <p className="truncate text-[11px] text-muted">{act.actorName}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted">
                    {formatTimeAgo(act.timestamp)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collections & Pending Dues Queue */}
        <div className="lg:col-span-7 rounded-2xl border border-edge bg-surface p-5 shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-[15px] font-semibold text-ink">
                Collections &amp; Payment Queue
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <Link
                to="/payments"
                className="inline-flex items-center gap-1 font-semibold text-teal-600 hover:underline"
              >
                Manage
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="divide-y divide-edge">
            {actionRequiredPayments.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted">
                All {bookings.length} booking schedules are fully collected.
              </div>
            ) : (
              actionRequiredPayments.map((pay) => {
                const customer = contacts.find((c) => c.id === pay.contactId);
                const balance = Math.max(0, (pay.expectedAmount || 0) - (pay.amount || 0));
                return (
                  <div
                    key={pay.id}
                    onClick={() => navigate('/payments')}
                    className="flex cursor-pointer items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 hover:bg-canvas/60 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-ink">
                          {pay.invoiceNumber}
                        </span>
                        <span className="truncate text-xs text-muted">
                          {customer?.name || 'Customer'} | {pay.type}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted">
                        Due {formatDate(pay.dueDate)}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-display text-xs font-bold text-navy-900 tabular-nums">
                        {formatINRCompact(balance)}
                      </span>
                      <StatusBadge status={pay.status} size="xs" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
