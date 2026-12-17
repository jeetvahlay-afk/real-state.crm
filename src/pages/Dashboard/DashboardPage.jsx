import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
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
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import MiniSparkline from '../../components/common/MiniSparkline';
import {
  formatArea,
  formatINR,
  formatINRCompact,
  formatRelativeSchedule,
  formatTimeAgo,
} from '../../utils/formatters';

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    properties,
    siteVisits,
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

  const kpiCards = [
    {
      label: 'Total Properties',
      value: metrics.totalProperties,
      change: '+12%',
      icon: Home,
      iconBg: 'bg-[#078C91]/12 text-[#078C91]',
      sparkColor: '#078C91',
      sparkData: [14, 18, 17, 23, 21, 29, 27, 35],
      to: '/properties',
    },
    {
      label: 'Active Leads',
      value: metrics.activeLeads,
      change: '+18%',
      icon: Users,
      iconBg: 'bg-[#2E7DDF]/12 text-[#2E7DDF]',
      sparkColor: '#2E7DDF',
      sparkData: [22, 26, 24, 32, 30, 38, 36, 46],
      to: '/leads',
    },
    {
      label: 'Active Deals',
      value: metrics.activeDeals,
      change: '+14%',
      icon: Handshake,
      iconBg: 'bg-[#F2A23A]/15 text-[#D98218]',
      sparkColor: '#F2A23A',
      sparkData: [16, 19, 21, 25, 22, 28, 31, 36],
      to: '/deals',
    },
    {
      label: 'Total Revenue',
      value: formatINRCompact(metrics.closedWonValue),
      change: '+22%',
      icon: IndianRupee,
      iconBg: 'bg-[#078C91]/12 text-[#078C91]',
      sparkColor: '#078C91',
      sparkData: [18, 22, 25, 24, 31, 35, 34, 44],
      to: '/payments',
    },
    {
      label: 'Upcoming Visits',
      value: metrics.upcomingVisits,
      change: '+10%',
      icon: Calendar,
      iconBg: 'bg-[#7C5CFC]/12 text-[#7C5CFC]',
      sparkColor: '#7C5CFC',
      sparkData: [12, 15, 14, 20, 18, 22, 21, 28],
      to: '/site-visits',
    },
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'Lead Inquiry':
        return { Icon: PhoneCall, cls: 'bg-[#078C91]/12 text-[#078C91]' };
      case 'Deal Update':
        return { Icon: Handshake, cls: 'bg-[#F2A23A]/15 text-[#D98218]' };
      case 'Site Visit':
        return { Icon: CalendarCheck, cls: 'bg-[#27A66A]/12 text-[#27A66A]' };
      case 'Payment':
      case 'Invoice':
        return { Icon: CreditCard, cls: 'bg-[#2E7DDF]/12 text-[#2E7DDF]' };
      default:
        return { Icon: Zap, cls: 'bg-[#7C5CFC]/12 text-[#7C5CFC]' };
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#E7ECF2] bg-white shadow-[0_1px_3px_rgba(16,43,70,0.04)]">
        <div
          className="absolute inset-0 bg-cover bg-right"
          style={{ backgroundImage: "url('/images/hero-villa.jpg')" }}
          aria-hidden="true"
        />
        {/* Clean Left-to-Right White Fade for Crisp Contrast */}
        <div
          className="absolute inset-0 hidden sm:block"
          style={{
            background:
              'linear-gradient(90deg, #FFFFFF 0%, rgba(255,255,255,0.96) 42%, rgba(255,255,255,0.65) 66%, rgba(16,43,70,0.12) 100%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 sm:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.92) 65%, rgba(255,255,255,0.72) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col justify-between gap-5 p-5 sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E7ECF2] bg-white/90 px-3 py-1 text-xs font-semibold text-[#172B45] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#078C91]" />
              Real Estate CRM
            </div>
            <h1 className="font-display mt-3.5 text-2xl font-bold leading-tight tracking-tight text-[#102B46] sm:text-3xl">
              Manage Properties, Leads &amp;{' '}
              <span className="text-[#078C91]">Deal Pipelines</span>
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/properties')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#102B46] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0B2038] transition-colors"
              >
                Properties
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/pipeline')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7ECF2] bg-white/90 px-4 py-2.5 text-xs font-semibold text-[#172B45] hover:bg-white transition-colors"
              >
                Sales Pipeline
              </button>
            </div>
          </div>

          {/* Floating Sales Growth Indicator Card */}
          <div className="w-full sm:w-auto self-start lg:self-center rounded-xl border border-white/80 bg-white/92 p-4 shadow-lg backdrop-blur-sm min-w-[205px]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#078C91]/12 text-[#078C91]">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div className="text-right">
                <div className="font-display text-xl font-bold text-[#102B46] tabular-nums">
                  +28%
                </div>
                <div className="text-xs font-semibold text-[#172B45]">Sales Growth</div>
                <div className="text-[11px] text-[#758397]">This Month</div>
              </div>
            </div>
            <div className="mt-2 flex justify-end">
              <MiniSparkline
                data={[15, 19, 17, 25, 29, 34, 42]}
                color="#078C91"
                width={150}
                height={28}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Five KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => navigate(card.to)}
              className="group flex items-center justify-between rounded-xl border border-[#E7ECF2] bg-white p-4 text-left shadow-[0_1px_2px_rgba(16,43,70,0.03)] hover:border-[#078C91]/40 hover:shadow-md transition-all"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                  <span className="truncate text-xs font-medium text-[#758397]">{card.label}</span>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-bold text-[#172B45] tabular-nums">
                    {card.value}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#27A66A]">
                    <ArrowUpRight className="h-3 w-3" />
                    {card.change}
                  </span>
                </div>
              </div>
              <div className="shrink-0 self-end">
                <MiniSparkline data={card.sparkData} color={card.sparkColor} width={66} height={32} />
              </div>
            </button>
          );
        })}
      </section>

      {/* 3. Middle Row: Featured Properties + Sales Pipeline + Upcoming Schedule */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Featured Properties (5 cols) */}
        <div className="xl:col-span-5 rounded-2xl border border-[#E7ECF2] bg-white p-5 shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Home className="h-4 w-4 text-[#078C91]" />
              <h2 className="font-display text-[15px] font-semibold text-[#172B45]">
                Featured Properties
              </h2>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#078C91] hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {featuredProperties.map((prop) => {
              const badgeLabel =
                prop.transactionType === 'Rent' ? 'For Rent' : 'For Sale';
              const badgeClass =
                prop.transactionType === 'Rent'
                  ? 'bg-[#2E7DDF] text-white'
                  : 'bg-[#27A66A] text-white';
              const isFav = !!favorites[prop.id];

              return (
                <div
                  key={prop.id}
                  onClick={() => navigate(`/properties/${prop.id}`)}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-[#E7ECF2] bg-white hover:border-[#078C91]/40 hover:shadow-md transition-all"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-[#F5F7FA]">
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
                      className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#172B45] shadow-sm hover:bg-white"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isFav ? 'fill-[#E45B5B] text-[#E45B5B]' : 'text-[#758397]'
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
                    <h3 className="truncate text-[13px] font-semibold text-[#172B45]">
                      {prop.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-[#758397]">
                      <MapPin className="h-3 w-3 shrink-0 text-[#078C91]" />
                      <span className="truncate">{prop.city}</span>
                    </div>
                    <div className="mt-2 font-display text-sm font-bold text-[#102B46] tabular-nums">
                      {prop.transactionType === 'Rent'
                        ? `${formatINR(prop.price)} / Month`
                        : formatINRCompact(prop.price)}
                    </div>
                    <div className="mt-2 flex items-center gap-2.5 border-t border-[#E7ECF2] pt-2 text-[11px] text-[#758397]">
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

        {/* Sales Pipeline (4 cols) */}
        <div className="xl:col-span-4 rounded-2xl border border-[#E7ECF2] bg-white p-5 shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-[#078C91]" />
              <h2 className="font-display text-[15px] font-semibold text-[#172B45]">
                Sales Pipeline
              </h2>
            </div>
            <Link
              to="/pipeline"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#078C91] hover:underline"
            >
              View Details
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
                  <span className="truncate text-xs font-medium text-[#172B45]">
                    {stage.label}
                  </span>
                </div>
                <div className="col-span-5">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F0F3F7]">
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
                <div className="col-span-2 text-right text-xs font-semibold text-[#172B45] tabular-nums">
                  {stage.percent}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Schedule (3 cols) */}
        <div className="xl:col-span-3 rounded-2xl border border-[#E7ECF2] bg-white p-5 shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#078C91]" />
              <h2 className="font-display text-[15px] font-semibold text-[#172B45]">
                Upcoming Schedule
              </h2>
            </div>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#078C91] hover:underline"
            >
              View Calendar
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="relative space-y-4 pl-4 before:absolute before:bottom-3 before:left-[5px] before:top-3 before:w-[1.5px] before:bg-[#E7ECF2]">
            {upcomingSchedule.map((visit, idx) => {
              const prop = properties.find((p) => p.id === visit.propertyId);
              const dotColor = idx === 0 ? 'bg-[#078C91]' : idx === 1 ? 'bg-[#2E7DDF]' : 'bg-[#27A66A]';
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
                    className="h-11 w-14 shrink-0 rounded-lg object-cover border border-[#E7ECF2]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-medium text-[#758397]">
                      {formatRelativeSchedule(visit.scheduledAt)}
                    </div>
                    <div className="truncate text-xs font-semibold text-[#172B45] group-hover:text-[#078C91]">
                      {visit.title}
                    </div>
                    <div className="truncate text-[11px] text-[#758397]">{visit.location}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Bottom Row: Recent Activities + Business Growth Banner */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Recent Activities (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E7ECF2] bg-white p-5 shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#078C91]" />
              <h2 className="font-display text-[15px] font-semibold text-[#172B45]">
                Recent Activities
              </h2>
            </div>
            <Link
              to="/activities"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#078C91] hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#E7ECF2]">
            {recentActivities.map((act) => {
              const { Icon, cls } = getActivityIcon(act.type);
              return (
                <div key={act.id} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${cls}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#172B45]">{act.title}</p>
                      <p className="truncate text-[11px] text-[#758397]">{act.actorName}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#758397]">
                    {formatTimeAgo(act.timestamp)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Business Growth Banner (7 cols) */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-2xl border border-[#102B46]/20 bg-[#0B2038] p-6 sm:p-7 text-white shadow-sm">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/images/banner-towers.jpg')" }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, rgba(11,32,56,0.96) 0%, rgba(16,43,70,0.88) 48%, rgba(7,140,145,0.45) 100%)',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="max-w-md">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#13B8B0]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#13B8B0]" />
                Business Growth
              </span>
              <h2 className="font-display mt-3 text-xl font-bold leading-snug sm:text-2xl">
                Pipeline &amp; Revenue Reports
              </h2>
              <button
                type="button"
                onClick={() => navigate('/reports')}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#078C91] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#13B8B0] transition-colors"
              >
                View Reports
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="self-start sm:self-end rounded-xl border border-white/15 bg-[#0B2038]/75 p-4 backdrop-blur-sm min-w-[190px]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#13B8B0]/20 text-[#13B8B0]">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div className="text-right">
                  <div className="font-display text-xl font-bold text-white tabular-nums">
                    +{Math.max(37, metrics.conversionRate)}%
                  </div>
                  <div className="text-xs font-medium text-[#D6E1EC]">Deal Conversion Rate</div>
                </div>
              </div>
              <div className="mt-2 flex justify-end">
                <MiniSparkline
                  data={[12, 18, 16, 24, 28, 33, 39]}
                  color="#13B8B0"
                  width={145}
                  height={26}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
