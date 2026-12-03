import { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell} from 'recharts';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { getApiErrorMessage } from '../../services/apiError';

const reportTabs = [
  'User Growth',
  'Worker Growth',
];

const ReportTabNav = ({ active, setActive }) => (
  <div className="flex flex-wrap items-center gap-2">
    {reportTabs.map((t) => {
      const isActive = active === t;
      return (
        <button
          key={t}
          type="button"
          onClick={() => setActive(t)}
          className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all ${
            isActive
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }`}
        >
          {t}
        </button>
      );
    })}
  </div>
);


const AdminReports = () => {
  const [activeTab, setActiveTab] = useState('User Growth');
  const [growthMonths, setGrowthMonths] = useState(6);
  const [growthData, setGrowthData] = useState([]);
  const [loadingGrowth, setLoadingGrowth] = useState(true);
  const [growthError, setGrowthError] = useState(null);
  const [verificationData, setVerificationData] = useState([]);
  const [loadingVerification, setLoadingVerification] = useState(true);
  const [verificationError, setVerificationError] = useState(null);
  const [bookingKpis, setBookingKpis] = useState(null);
  const [loadingBookingKpis, setLoadingBookingKpis] = useState(true);
  const [bookingKpisError, setBookingKpisError] = useState(null);
  const growthSeries =
    activeTab === 'User Growth'
      ? {
          dataKey: 'users',
          label: 'Total Users',
          color: '#10b981',
        }
      : {
          dataKey: 'workers',
          label: 'Total Workers',
          color: '#f97316',
        };

  const currency = bookingKpis?.currency || 'MAD';
  const kpis = [
    {
      label: 'Completion Rate',
      value: bookingKpis ? `${Number(bookingKpis.completionRate ?? 0).toLocaleString()}%` : '—',
    },
    {
      label: 'Cancellation Rate',
      value: bookingKpis ? `${Number(bookingKpis.cancellationRate ?? 0).toLocaleString()}%` : '—',
    },
    {
      label: 'Avg. completed booking',
      value: bookingKpis
        ? `${Number(bookingKpis.averageBookingValue ?? 0).toLocaleString()} ${currency}`
        : '—',
    },
    {
      label: 'Total Bookings',
      value: bookingKpis ? Number(bookingKpis.totalBookings ?? 0).toLocaleString() : '—',
    },
  ];

  useEffect(() => {
    const loadBookingKpis = async () => {
      setLoadingBookingKpis(true);
      setBookingKpisError(null);
      try {
        const response = await fetch('/api/admin/bookings/kpis', {
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Could not load booking KPIs.'));
        }
        setBookingKpis(await response.json());
      } catch (error) {
        setBookingKpisError(error.message);
      } finally {
        setLoadingBookingKpis(false);
      }
    };

    loadBookingKpis();
  }, []);

  useEffect(() => {
  const loadGrowth = async () => {
    setLoadingGrowth(true);
    setGrowthError(null);

    try {
      const response = await fetch(
        `/api/admin/users/growth?months=${growthMonths}`,
        {
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error(await getApiErrorMessage(response, 'Could not load growth report.'));
      }

      const data = await response.json();

      const mappedData = data.map((point) => ({
        month: new Date(
          `${point.month}-01T00:00:00`
        ).toLocaleDateString('en', {
          month: 'short',
          year: '2-digit',
        }),
        users: point.totalUsers,
        workers: point.totalWorkers,
      }));

      setGrowthData(mappedData);
    } catch (error) {
      setGrowthError(error.message);
    } finally {
      setLoadingGrowth(false);
    }
  };

  loadGrowth();
  }, [growthMonths]);

  useEffect(() => {
    const loadVerificationStats = async () => {
      setLoadingVerification(true);
      setVerificationError(null);

      try {
        const response = await fetch(
          '/api/admin/verifications/stats',
          {
            credentials: 'include',
          }
        );

        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Could not load verification report.'));
        }

        const data = await response.json();

        setVerificationData([
          {
            name: 'Verified',
            value: data.verifiedWorkers,
            color: '#10b981',
          },
          {
            name: 'Pending',
            value: data.pendingWorkers,
            color: '#f59e0b',
          },
          {
            name: 'Rejected',
            value: data.rejectedWorkers,
            color: '#ef4444',
          },
        ]);
      } catch (error) {
        setVerificationError(error.message);
      } finally {
        setLoadingVerification(false);
      }
    };

    loadVerificationStats();
  }, []);

  const escapeCsvValue = (value) => {
  const text = String(value ?? '');

  return `"${text.replaceAll('"', '""')}"`;};

  const exportDisabled =
  loadingGrowth ||
  loadingVerification ||
  Boolean(growthError) ||
  Boolean(verificationError) ||
  growthData.length === 0 ||
  verificationData.length === 0;


  const handleExportCsv = () => {
    if (
      growthData.length === 0 ||
      verificationData.length === 0
    ) {
      return;
    }

    const rows =
    [
      ['MOQAF Platform Report'],
      ['Period', `Last ${growthMonths} months`],
      ['Generated', new Date().toLocaleString(),],
      [],
      ['User and Worker Growth'],
      ['Month', 'Total Users', 'Total Workers'],
      ...growthData.map((point) => [point.month, point.users, point.workers,]),
      [],
      ['Verification Status'],
      ['Status', 'Workers'],
      ...verificationData.map((status) => [status.name, status.value,]),
    ];

    const csvContent = rows.map((row) => row.map(escapeCsvValue).join(',')).join('\n');

    const blob = new Blob(
      [`\uFEFF${csvContent}`],
      {
        type: 'text/csv;charset=utf-8;',
      }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download =
      `moqaf-platform-report-${growthMonths}-months.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    if (exportDisabled) {
      return;
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    pdf.setFontSize(18);
    pdf.text('MOQAF Platform Report', 14, 18);

    pdf.setFontSize(10);
    pdf.setTextColor(100);

    pdf.text(
      `Period: Last ${growthMonths} months`,
      14,
      27
    );

    pdf.text(
      `Generated: ${new Date().toLocaleString()}`,
      14,
      33
    );

    pdf.setTextColor(0);

    autoTable(pdf, {
      startY: 42,
      head: [
        ['Month', 'Total Users', 'Total Workers'],
      ],
      body: growthData.map((point) => [
        point.month,
        point.users,
        point.workers,
      ]),
      styles: {
        fontSize: 9,
      },
      headStyles: {
        fillColor: [5, 150, 105],
      },
    });

    const verificationStartY =
      pdf.lastAutoTable.finalY + 12;

    pdf.setFontSize(13);
    pdf.text(
      'Verification Status',
      14,
      verificationStartY
    );

    autoTable(pdf, {
      startY: verificationStartY + 5,
      head: [['Status', 'Workers']],
      body: verificationData.map((status) => [
        status.name,
        status.value,
      ]),
      styles: {
        fontSize: 9,
      },
      headStyles: {
        fillColor: [15, 118, 110],
      },
    });

    pdf.save(
      `moqaf-platform-report-${growthMonths}-months.pdf`
    );
  };

  return (
    <div className="min-h-screen space-y-4 bg-slate-50/50 p-4 sm:space-y-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={handleExportPdf}
          disabled={exportDisabled}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FileText className="h-3.5 w-3.5" />
          Export PDF
        </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exportDisabled}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
      </div>

    <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-slate-800">
          Reporting period
        </p>

        <p className="mt-0.5 text-xs text-slate-400">
          Select how many months to include.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        {[3, 6, 9, 12].map((months) => (
          <button
            key={months}
            type="button"
            onClick={() => setGrowthMonths(months)}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
              growthMonths === months
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {months} months
          </button>
        ))}
      </div>
    </div>


      {/* Report tab nav */}
      <ReportTabNav active={activeTab} setActive={setActiveTab} />

      {/* Charts row */}
      <div className="grid grid-cols-12 gap-4 sm:gap-6">
      <div className="col-span-12 min-w-0 rounded-2xl border border-slate-100 bg-white p-4 sm:p-6 lg:col-span-8">
  <div className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="text-sm font-bold text-slate-900">
        {activeTab}
      </h2>

      <p className="mt-1 text-xs text-slate-400">
        Cumulative registrations over the selected period
      </p>
    </div>

    <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-500">
      Last {growthMonths} months
    </span>
  </div>

  {loadingGrowth ? (
    <div className="flex h-72 items-center justify-center">
      <p className="text-sm text-slate-400">
        Loading growth report...
      </p>
    </div>
  ) : growthError ? (
    <div className="flex h-72 items-center justify-center">
      <p className="text-sm text-red-600">
        Error: {growthError}
      </p>
    </div>
  ) : growthData.length === 0 ? (
    <div className="flex h-72 items-center justify-center">
      <p className="text-sm text-slate-400">
        No growth data available.
      </p>
    </div>
  ) : (
    <div className="h-64 sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={growthData} margin={{ left: -16, right: 4 }}>
          <defs>
            <linearGradient
              id="growthFill"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={growthSeries.color}
                stopOpacity={0.35}
              />
              <stop
                offset="100%"
                stopColor={growthSeries.color}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="#f1f5f9"
            vertical={false}
          />

          <XAxis
            dataKey="month"
            stroke="#94a3b8"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />

          <YAxis
            width={38}
            stroke="#94a3b8"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />

          <Tooltip
            contentStyle={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              fontSize: 12,
            }}
          />

          <Area
            type="monotone"
            dataKey={growthSeries.dataKey}
            name={growthSeries.label}
            stroke={growthSeries.color}
            strokeWidth={2}
            fill="url(#growthFill)"
            dot={false}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )}
</div>

        <div className="col-span-12 min-w-0 rounded-2xl border border-slate-100 bg-white p-4 sm:p-6 lg:col-span-4">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900">
              Verification Status
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Current worker verification distribution
            </p>
          </div>

          {loadingVerification ? (
            <div className="flex h-72 items-center justify-center">
              <p className="text-sm text-slate-400">
                Loading verification report...
              </p>
            </div>
          ) : verificationError ? (
            <div className="flex h-72 items-center justify-center">
              <p className="text-center text-sm text-red-600">
                Error: {verificationError}
              </p>
            </div>
          ) : verificationData.length === 0 ? (
            <div className="flex h-72 items-center justify-center">
              <p className="text-sm text-slate-400">
                No verification data available.
              </p>
            </div>
          ) : (
            <div className="h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={verificationData}
                  layout="vertical"
                  margin={{ left: 10, right: 20 }}
                >
                  <CartesianGrid
                    stroke="#f1f5f9"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={70}
                  />

                  <Tooltip
                    formatter={(value) => [
                      `${value} workers`,
                      'Workers',
                    ]}
                    contentStyle={{
                      background: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />

                  <Bar
                    dataKey="value"
                    radius={[0, 6, 6, 0]}
                    barSize={22}
                  >
                    {verificationData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* KPIs row */}
      {bookingKpisError && (
        <p role="alert" className="text-xs text-red-600">
          Booking KPIs unavailable: {bookingKpisError}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5"
          >
            <p className="text-xs text-slate-400 mb-1">{k.label}</p>
            <p className="text-2xl font-bold text-slate-900">
              {loadingBookingKpis ? '—' : k.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminReports;
