
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
    Zap,
    ZapOff,
    Activity,
    Search,
    SlidersHorizontal,
    RefreshCw,
    ShieldCheck,
    ShieldAlert,
    MapPin,
    Clock,
    Users,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Plus,
    X,
    CalendarDays,
    AlertCircle,
    LoaderCircle,
    FileText,
    SearchX,
    Share2,
    Check
} from "lucide-react";

import api from "../services/api";

const statusConfig = {
    "Power On": {
        icon: Zap,
        color: "text-emerald-700",
        background: "bg-emerald-50",
        border: "border-emerald-200"
    },
    "Outage": {
        icon: ZapOff,
        color: "text-red-700",
        background: "bg-red-50",
        border: "border-red-200"
    },
    "Low Voltage": {
        icon: Activity,
        color: "text-amber-700",
        background: "bg-amber-50",
        border: "border-amber-200"
    }
};

const defaultFilters = {
    search: "",
    status: "all",
    verified: "all",
    dateRange: "all",
    startDate: "",
    endDate: "",
    sort: "newest"
};

const initialPagination = {
    currentPage: 1,
    pageSize: 10,
    totalReports: 0,
    totalPages: 0,
    returnedReports: 0,
    hasNextPage: false,
    hasPreviousPage: false
};

const validStatuses = [
    "all",
    "Power On",
    "Outage",
    "Low Voltage"
];

const validVerification = [
    "all",
    "true",
    "false"
];

const validDateRanges = [
    "all",
    "today",
    "24hours",
    "7days",
    "30days",
    "custom"
];

const validSorts = [
    "newest",
    "oldest",
    "confirmed",
    "area"
];

const validPageSizes = [
    5,
    10,
    20,
    50
];
const dateLabels = {
    today: "Today",
    "24hours": "Last 24 hours",
    "7days": "Last 7 days",
    "30days": "Last 30 days",
    custom: "Custom date range"
};

// Validate dates received from the URL
function isValidDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        value.startsWith("0000")
    ) {
        return false;
    }

    const date = new Date(value + "T00:00:00Z");

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

// Validate page numbers
function parsePage(value) {
    if (
        typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value)
    ) {
        return 1;
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number > 1000000
    ) {
        return 1;
    }

    return number;
}

// Read filters from the URL
function readUrlState(params) {
    const search = (
        params.get("search") || ""
    ).slice(0, 250);

    const status = params.get("status");
    const verified = params.get("verified");
    const dateRange = params.get("dateRange");
    const sort = params.get("sort");

    const selectedDateRange =
        validDateRanges.includes(dateRange)
            ? dateRange
            : "all";

    const rawStartDate = params.get("startDate");
    const rawEndDate = params.get("endDate");

    const startDate =
        selectedDateRange === "custom" &&
        isValidDate(rawStartDate)
            ? rawStartDate
            : "";

    const endDate =
        selectedDateRange === "custom" &&
        isValidDate(rawEndDate)
            ? rawEndDate
            : "";

    const requestedLimit = params.get("limit");

    const parsedLimit =
        requestedLimit &&
        /^[1-9]\d*$/.test(requestedLimit)
            ? Number(requestedLimit)
            : 10;

    const pageSize =
        validPageSizes.includes(parsedLimit)
            ? parsedLimit
            : 10;

    return {
        filters: {
            search,

            status: validStatuses.includes(status)
                ? status
                : "all",

            verified: validVerification.includes(verified)
                ? verified
                : "all",

            dateRange: selectedDateRange,

            startDate,

            endDate,

            sort: validSorts.includes(sort)
                ? sort
                : "newest"
        },

        page: parsePage(params.get("page")),

        pageSize
    };
}

// Convert filters into clean URL parameters
function buildUrlParams(filters, page, pageSize) {
    const params = new URLSearchParams();

    if (filters.search) {
        params.set("search", filters.search);
    }

    if (filters.status !== "all") {
        params.set("status", filters.status);
    }

    if (filters.verified !== "all") {
        params.set("verified", filters.verified);
    }

    if (filters.dateRange !== "all") {
        params.set("dateRange", filters.dateRange);
    }

    if (filters.dateRange === "custom") {
        if (filters.startDate) {
            params.set("startDate", filters.startDate);
        }

        if (filters.endDate) {
            params.set("endDate", filters.endDate);
        }
    }

    if (filters.sort !== "newest") {
        params.set("sort", filters.sort);
    }

    if (page !== 1) {
        params.set("page", String(page));
    }

    if (pageSize !== 10) {
        params.set("limit", String(pageSize));
    }

    return params;
}

function formatDate(value) {
    if (!value) return "Unknown date";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }

    return new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Accra"
    }).format(date);
}

function formatReference(id) {
    return `GW-${String(id).padStart(6, "0")}`;
}

function StatCard({
    label,
    value,
    icon: Icon,
    color,
    background
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {label}
                    </p>

                    <p className="mt-2 text-3xl font-bold text-brand-900">
                        {value ?? "—"}
                    </p>
                </div>

                <div className={`rounded-xl p-3 ${background}`}>
                    <Icon className={`h-6 w-6 ${color}`} />
                </div>
            </div>
        </div>
    );
}

function ReportCard({ report }) {
    const config = statusConfig[report.status] || {
        icon: Activity,
        color: "text-slate-600",
        background: "bg-slate-100",
        border: "border-slate-200"
    };

    const StatusIcon = config.icon;

    return (
        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">

            <div className="flex items-start justify-between gap-3">
                <div className={`rounded-xl p-3 ${config.background}`}>
                    <StatusIcon className={`h-6 w-6 ${config.color}`} />
                </div>

                {report.is_verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <ShieldCheck className="h-4 w-4" />
                        Verified
                    </span>
                ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        <ShieldAlert className="h-4 w-4" />
                        Unverified
                    </span>
                )}
            </div>

            <div className="mt-5">
                <p className="text-xs font-medium tracking-wide text-slate-400">
                    {formatReference(report.id)}
                </p>

                <h2 className="mt-1 break-words font-display text-xl font-bold capitalize text-brand-900">
                    {report.area}
                </h2>

                <span className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${config.background} ${config.color} ${config.border}`}>
                    {report.status}
                </span>
            </div>

            <div className="mt-5 space-y-3 text-sm text-slate-600">

                <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-brand-500" />
                    <span>Community electricity update</span>
                </div>

                <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0 text-brand-500" />
                    <span>{formatDate(report.created_at)}</span>
                </div>

                {report.estimated_duration &&
                    report.status !== "Power On" && (
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 shrink-0 text-brand-500" />

                        <span>
                            Estimated duration: {report.estimated_duration}
                        </span>
                    </div>
                )}
            </div>

            <div className="mt-5 flex-1 rounded-xl bg-slate-50 p-4">
                <p className="line-clamp-3 break-words text-sm leading-relaxed text-slate-600">
                    {report.notes || "No additional notes provided."}
                </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Users className="h-4 w-4 text-brand-500" />

                    <span>
                        {report.confirmation_count ?? 0}{" "}
                        {Number(report.confirmation_count) === 1
                            ? "confirmation"
                            : "confirmations"}
                    </span>
                </div>

                <Link
                    to={`/outages/${report.id}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-900"
                >
                    View details
                    <ArrowRight className="h-4 w-4" />
                </Link>
            </div>

            <p className="mt-3 truncate text-xs text-slate-400">
                Reported by {report.full_name || "Community member"}
            </p>
        </article>
    );
}

function FilterSelect({
    label,
    value,
    onChange,
    options
}) {
    return (
        <label className="block">

            <span className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
            </span>

            <select
                value={value}
                onChange={event => onChange(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
                {options.map(option => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

function FilterChip({ label, onRemove }) {
    return (
        <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove filter: ${label}`}
            className="inline-flex max-w-full items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-100"
        >
            <span className="truncate">
                {label}
            </span>

            <X className="h-3.5 w-3.5 shrink-0" />
        </button>
    );
}

function Pagination({
    pagination,
    page,
    onPageChange,
    loading
}) {
    const totalPages = pagination.totalPages;

    if (totalPages <= 1) return null;

    const pages = [...new Set([
        1,
        page - 1,
        page,
        page + 1,
        totalPages
    ])]
        .filter(number =>
            number >= 1 && number <= totalPages
        )
        .sort((a, b) => a - b);

    return (
        <nav
            aria-label="Report pagination"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >
            <button
                type="button"
                disabled={loading || page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
                <ChevronLeft className="h-4 w-4" />
                Previous
            </button>

            {pages.map((number, index) => (
                <div
                    key={number}
                    className="flex items-center gap-2"
                >
                    {index > 0 &&
                        number - pages[index - 1] > 1 && (
                        <span className="px-1 text-slate-400">
                            ...
                        </span>
                    )}

                    <button
                        type="button"
                        disabled={loading}
                        aria-current={
                            page === number
                                ? "page"
                                : undefined
                        }
                        onClick={() => onPageChange(number)}
                        className={`min-w-10 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                            page === number
                                ? "border-brand-700 bg-brand-700 text-white"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-brand-50"
                        }`}
                    >
                        {number}
                    </button>
                </div>
            ))}

            <button
                type="button"
                disabled={loading || page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Next
                <ChevronRight className="h-4 w-4" />
            </button>
        </nav>
    );
}

export default function Outages() {

    // URL is the source of truth for filters
    const [searchParams, setSearchParams] =
        useSearchParams();

    const urlString = searchParams.toString();

    const {
        filters,
        page,
        pageSize
    } = useMemo(() => {
        return readUrlState(
            new URLSearchParams(urlString)
        );
    }, [urlString]);

    const [reports, setReports] = useState([]);

    const [pagination, setPagination] = useState({
        ...initialPagination
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [refreshKey, setRefreshKey] = useState(0);
    const [lastUpdated, setLastUpdated] = useState(null);

    const [summaryAreaInput, setSummaryAreaInput] = useState("");
    const [summaryPeriodInput, setSummaryPeriodInput] = useState("7days");

    const [summaryScope, setSummaryScope] = useState({
        area: "",
        dateRange: "all"
    });

    const summaryPeriodLabels = {
        all: "All dates",
        "24hours": "Last 24 hours",
        "7days": "Last 7 days",
        "30days": "Last 30 days"
    };

    const [statsLoading, setStatsLoading] = useState(true);
    const [statsError, setStatsError] = useState(false);

    const [copied, setCopied] = useState(false);
    const [shareError, setShareError] = useState("");

    const [stats, setStats] = useState({
        total: null,
        powerOn: null,
        outages: null,
        lowVoltage: null
    });

    const invalidDateRange = Boolean(
        filters.dateRange === "custom" &&
        filters.startDate &&
        filters.endDate &&
        filters.startDate > filters.endDate
    );

    const missingCustomDates =
        filters.dateRange === "custom" &&
        !filters.startDate &&
        !filters.endDate;

    // Clean invalid or unnecessary URL parameters
    useEffect(() => {
        const cleanParams = buildUrlParams(
            filters,
            page,
            pageSize
        );

        if (cleanParams.toString() !== urlString) {
            setSearchParams(cleanParams, {
                replace: true
            });
        }

    }, [
        filters,
        page,
        pageSize,
        urlString,
        setSearchParams
    ]);

    // Reset sharing feedback when the URL changes
    useEffect(() => {
        setCopied(false);
        setShareError("");
    }, [urlString]);

    // Automatically clear copied feedback
    useEffect(() => {
        if (!copied) return;

        const timer = setTimeout(() => {
            setCopied(false);
        }, 2500);

        return () => clearTimeout(timer);

    }, [copied]);

    // Retrieve overall community statistics
    useEffect(() => {
        const controller = new AbortController();

        async function loadStatistics() {
            setStatsLoading(true);
            setStatsError(false);

            setStats({
                total: null,
                powerOn: null,
                outages: null,
                lowVoltage: null
            });

            try {
                const requests = [
                    { page: 1, limit: 1 },

                    {
                        page: 1,
                        limit: 1,
                        status: "Power On"
                    },

                    {
                        page: 1,
                        limit: 1,
                        status: "Outage"
                    },

                    {
                        page: 1,
                        limit: 1,
                        status: "Low Voltage"
                    }
                ];

                const results = await Promise.all(
                    requests.map(params =>
                        api.get("/outages", {
                            params: {
                                ...params,
                                ...(summaryScope.area
                                    ? { area: summaryScope.area }
                                    : {}),
                                dateRange: summaryScope.dateRange
                            },
                            signal: controller.signal
                        })
                    )
                );

                if (controller.signal.aborted) return;

                setStats({
                    total:
                        results[0].data.pagination.totalReports,

                    powerOn:
                        results[1].data.pagination.totalReports,

                    outages:
                        results[2].data.pagination.totalReports,

                    lowVoltage:
                        results[3].data.pagination.totalReports
                });

            } catch (err) {
                if (controller.signal.aborted) return;

                setStatsError(true);

                setStats({
                    total: null,
                    powerOn: null,
                    outages: null,
                    lowVoltage: null
                });

            } finally {
                if (!controller.signal.aborted) {
                    setStatsLoading(false);
                }
            }
        }

        loadStatistics();

        return () => controller.abort();

    }, [refreshKey, summaryScope]);

    // Retrieve reports using URL filters
    useEffect(() => {
        if (invalidDateRange || missingCustomDates) {
            setLoading(false);
            setError("");
            return;
        }

        const controller = new AbortController();

        setLoading(true);
        setError("");

        async function loadReports() {
            try {
                const params = {
                    page,
                    limit: pageSize,
                    sort: filters.sort
                };

                if (filters.search.trim()) {
                    params.search = filters.search.trim();
                }

                if (filters.status !== "all") {
                    params.status = filters.status;
                }

                if (filters.verified !== "all") {
                    params.verified = filters.verified;
                }

                if (filters.dateRange !== "all") {
                    params.dateRange = filters.dateRange;
                }

                if (filters.dateRange === "custom") {
                    if (filters.startDate) {
                        params.startDate = filters.startDate;
                    }

                    if (filters.endDate) {
                        params.endDate = filters.endDate;
                    }
                }

                const response = await api.get("/outages", {
                    params,
                    signal: controller.signal
                });

                if (controller.signal.aborted) return;

                const data = response.data;

                if (
                    !Array.isArray(data.reports) ||
                    !data.pagination
                ) {
                    throw new Error("Unexpected API response");
                }

                const lastPage = Math.max(
                    1,
                    data.pagination.totalPages
                );

                // Correct pages that no longer exist
                if (page > lastPage) {
                    setSearchParams(
                        buildUrlParams(
                            filters,
                            lastPage,
                            pageSize
                        ),
                        { replace: true }
                    );

                    return;
                }

                setReports(data.reports);
                setPagination(data.pagination);
                setLastUpdated(new Date());

            } catch (err) {
                if (controller.signal.aborted) return;

                setReports([]);

                setPagination({
                    ...initialPagination,
                    currentPage: page,
                    pageSize
                });

                setError(
                    err.response?.data?.message ||
                    "Unable to retrieve community reports. Please try again."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        const timer = setTimeout(loadReports, 350);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };

    }, [
        filters,
        page,
        pageSize,
        refreshKey,
        invalidDateRange,
        missingCustomDates,
        setSearchParams
    ]);

    // Update a filter and reset pagination
    function updateFilter(name, value) {
        const updated = {
            ...filters,
            [name]: value
        };

        if (
            name === "dateRange" &&
            value !== "custom"
        ) {
            updated.startDate = "";
            updated.endDate = "";
        }

        setSearchParams(
            buildUrlParams(updated, 1, pageSize),
            {
                // Avoid a browser history entry
                // for every search keystroke
                replace: name === "search"
            }
        );
    }

    // Clear all filters and restore default settings
    function clearFilters() {
        setSearchParams(
            buildUrlParams(
                defaultFilters,
                1,
                10
            )
        );
    }

    function refreshReports() {
        setRefreshKey(previous => previous + 1);
    }

    function changePageSize(value) {
        const newSize = Number(value);

        if (!validPageSizes.includes(newSize)) {
            return;
        }

        setSearchParams(
            buildUrlParams(
                filters,
                1,
                newSize
            )
        );
    }

    function changePage(number) {
        if (
            number < 1 ||
            number > pagination.totalPages ||
            number === page
        ) {
            return;
        }

        setSearchParams(
            buildUrlParams(
                filters,
                number,
                pageSize
            )
        );

        document.getElementById("report-results")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
    }

    // Copy the current filtered page URL
    async function shareResults() {
        setShareError("");

        try {
            await navigator.clipboard.writeText(
                window.location.href
            );

            setCopied(true);

        } catch (err) {
            setShareError(
                "Unable to copy automatically. Copy the URL from your browser's address bar."
            );
        }
    }

    const activeFilters = [];

    if (filters.search.trim()) {
        activeFilters.push({
            key: "search",
            label: `Search: ${filters.search.trim()}`,
            remove: () => updateFilter("search", "")
        });
    }

    if (filters.status !== "all") {
        activeFilters.push({
            key: "status",
            label: filters.status,
            remove: () => updateFilter("status", "all")
        });
    }

    if (filters.verified !== "all") {
        activeFilters.push({
            key: "verified",

            label: filters.verified === "true"
                ? "Verified"
                : "Unverified",

            remove: () => updateFilter("verified", "all")
        });
    }

    if (filters.dateRange !== "all") {
        activeFilters.push({
            key: "dateRange",

            label: filters.dateRange === "custom"
                ? `${filters.startDate || "Any start"} to ${filters.endDate || "Any end"}`
                : dateLabels[filters.dateRange],

            remove: () => updateFilter("dateRange", "all")
        });
    }

    const firstResult = pagination.totalReports > 0
        ? (pagination.currentPage - 1) *
            pagination.pageSize + 1
        : 0;

    const lastResult = Math.min(
        firstResult + reports.length - 1,
        pagination.totalReports
    );

    return (
        <main className="min-h-screen bg-paper">

            {/* Page header */}
            <section className="relative overflow-hidden bg-brand-800 text-white">

                <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-white/5" />

                <div className="absolute -bottom-40 right-40 h-80 w-80 rounded-full bg-white/5" />

                <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">

                    <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                        Community power monitor
                    </p>

                    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">

                        <div>
                            <h1 className="max-w-3xl font-display text-3xl font-extrabold leading-tight sm:text-5xl">
                                Community electricity reports
                            </h1>

                            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                                Explore electricity updates shared by
                                communities across Ghana. Search for your
                                neighbourhood, filter reports and stay
                                informed about local power conditions.
                            </p>
                        </div>

                        <Link
                            to="/report"
                            className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3.5 text-sm font-bold text-brand-900 transition hover:brightness-105"
                        >
                            <Plus className="h-5 w-5" />
                            Submit a report
                        </Link>
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

                {/* Overall statistics */}
                <section className="mb-8">

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                        <div>
                            <h2 className="font-display text-xl font-bold text-brand-900">
                                Community overview
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                {summaryScope.area || "All communities"}
                                {" · "}
                                {summaryPeriodLabels[summaryScope.dateRange]}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={refreshReports}
                            disabled={loading || statsLoading}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${
                                loading || statsLoading
                                    ? "animate-spin"
                                    : ""
                            }`} />

                            Refresh
                        </button>
                    </div>

                    <form
                        onSubmit={event => {
                            event.preventDefault();

                            setSummaryScope({
                                area: summaryAreaInput.trim(),
                                dateRange: summaryPeriodInput
                            });
                        }}
                        className="mb-5 rounded-xl border border-slate-200 bg-white p-4"
                    >
                        <div className="grid gap-3 md:grid-cols-[1fr_180px_auto_auto] md:items-end">

                            <div>
                                <label
                                    htmlFor="summary-area"
                                    className="mb-2 block text-xs font-semibold text-slate-600"
                                >
                                    Community or neighbourhood
                                </label>

                                <input
                                    id="summary-area"
                                    type="search"
                                    value={summaryAreaInput}
                                    maxLength={150}
                                    onChange={event =>
                                        setSummaryAreaInput(event.target.value)
                                    }
                                    placeholder="e.g. Madina, Weija or East Legon"
                                    className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-brand-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="summary-period"
                                    className="mb-2 block text-xs font-semibold text-slate-600"
                                >
                                    Reporting period
                                </label>

                                <select
                                    id="summary-period"
                                    value={summaryPeriodInput}
                                    onChange={event =>
                                        setSummaryPeriodInput(event.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-brand-500"
                                >
                                    <option value="24hours">
                                        Last 24 hours
                                    </option>

                                    <option value="7days">
                                        Last 7 days
                                    </option>

                                    <option value="30days">
                                        Last 30 days
                                    </option>

                                    <option value="all">
                                        All dates
                                    </option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="rounded-lg bg-brand-700 px-4 py-3 text-sm font-bold text-white hover:bg-brand-800"
                            >
                                View summary
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setSummaryAreaInput("");
                                    setSummaryPeriodInput("7days");

                                    setSummaryScope({
                                        area: "",
                                        dateRange: "all"
                                    });
                                }}
                                className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Reset
                            </button>

                        </div>
                    </form>

                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

                        <StatCard
                            label="Total reports"
                            value={stats.total}
                            icon={FileText}
                            color="text-brand-600"
                            background="bg-brand-50"
                        />

                        <StatCard
                            label="Power On"
                            value={stats.powerOn}
                            icon={Zap}
                            color="text-emerald-700"
                            background="bg-emerald-50"
                        />

                        <StatCard
                            label="Outages"
                            value={stats.outages}
                            icon={ZapOff}
                            color="text-red-700"
                            background="bg-red-50"
                        />

                        <StatCard
                            label="Low Voltage"
                            value={stats.lowVoltage}
                            icon={Activity}
                            color="text-amber-700"
                            background="bg-amber-50"
                        />
                    </div>

                    {statsError && (
                        <p className="mt-3 text-sm text-red-600">
                            Community statistics are temporarily unavailable.
                            Use Refresh to try again.
                        </p>
                    )}

                    {lastUpdated && (
                        <p className="mt-3 text-xs text-slate-400">
                            Reports last refreshed: {formatDate(lastUpdated)}
                        </p>
                    )}
                </section>

                {/* Advanced search and filters */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                        <div className="flex items-center gap-3">

                            <div className="rounded-xl bg-brand-50 p-3">
                                <SlidersHorizontal className="h-5 w-5 text-brand-600" />
                            </div>

                            <div>
                                <h2 className="font-display text-lg font-bold text-brand-900">
                                    Search and filters
                                </h2>

                                <p className="text-xs text-slate-500 sm:text-sm">
                                    Find the electricity updates you need.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="shrink-0 text-sm font-semibold text-brand-600 hover:underline"
                        >
                            Clear all
                        </button>
                    </div>

                    {/* Search field */}
                    <label className="block">

                        <span className="mb-2 block text-sm font-semibold text-slate-700">
                            Search reports
                        </span>

                        <div className="relative">

                            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                            <input
                                type="search"
                                value={filters.search}
                                maxLength={250}
                                onChange={event =>
                                    updateFilter(
                                        "search",
                                        event.target.value
                                    )
                                }
                                placeholder="Search community, notes or report reference..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                            />
                        </div>
                    </label>

                    {/* Filter controls */}
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                        <FilterSelect
                            label="Electricity status"
                            value={filters.status}
                            onChange={value =>
                                updateFilter("status", value)
                            }
                            options={[
                                {
                                    value: "all",
                                    label: "All statuses"
                                },
                                {
                                    value: "Power On",
                                    label: "Power On"
                                },
                                {
                                    value: "Outage",
                                    label: "Outage"
                                },
                                {
                                    value: "Low Voltage",
                                    label: "Low Voltage"
                                }
                            ]}
                        />

                        <FilterSelect
                            label="Verification"
                            value={filters.verified}
                            onChange={value =>
                                updateFilter("verified", value)
                            }
                            options={[
                                {
                                    value: "all",
                                    label: "All reports"
                                },
                                {
                                    value: "true",
                                    label: "Verified only"
                                },
                                {
                                    value: "false",
                                    label: "Unverified only"
                                }
                            ]}
                        />

                        <FilterSelect
                            label="Date range"
                            value={filters.dateRange}
                            onChange={value =>
                                updateFilter("dateRange", value)
                            }
                            options={[
                                {
                                    value: "all",
                                    label: "Any time"
                                },
                                {
                                    value: "today",
                                    label: "Today"
                                },
                                {
                                    value: "24hours",
                                    label: "Last 24 hours"
                                },
                                {
                                    value: "7days",
                                    label: "Last 7 days"
                                },
                                {
                                    value: "30days",
                                    label: "Last 30 days"
                                },
                                {
                                    value: "custom",
                                    label: "Custom date range"
                                }
                            ]}
                        />

                        <FilterSelect
                            label="Sort by"
                            value={filters.sort}
                            onChange={value =>
                                updateFilter("sort", value)
                            }
                            options={[
                                {
                                    value: "newest",
                                    label: "Newest first"
                                },
                                {
                                    value: "oldest",
                                    label: "Oldest first"
                                },
                                {
                                    value: "confirmed",
                                    label: "Most confirmed"
                                },
                                {
                                    value: "area",
                                    label: "Community A–Z"
                                }
                            ]}
                        />
                    </div>

                    {/* Custom date range */}
                    {filters.dateRange === "custom" && (
                        <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50 p-4">

                            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-brand-700">
                                <CalendarDays className="h-5 w-5" />
                                Select your date range
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">

                                <label>
                                    <span className="mb-2 block text-sm font-medium text-slate-700">
                                        Start date
                                    </span>

                                    <input
                                        type="date"
                                        value={filters.startDate}
                                        max={filters.endDate || undefined}
                                        onChange={event =>
                                            updateFilter(
                                                "startDate",
                                                event.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500"
                                    />
                                </label>

                                <label>
                                    <span className="mb-2 block text-sm font-medium text-slate-700">
                                        End date
                                    </span>

                                    <input
                                        type="date"
                                        value={filters.endDate}
                                        min={filters.startDate || undefined}
                                        onChange={event =>
                                            updateFilter(
                                                "endDate",
                                                event.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500"
                                    />
                                </label>
                            </div>

                            {invalidDateRange && (
                                <p className="mt-3 text-sm font-medium text-red-600">
                                    The start date cannot be later than
                                    the end date.
                                </p>
                            )}

                            {missingCustomDates && (
                                <p className="mt-3 text-sm text-slate-600">
                                    Select at least one date to apply
                                    this filter.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Active filters */}
                    {activeFilters.length > 0 && (
                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">

                            <span className="mr-1 text-xs font-semibold text-slate-500">
                                Active filters:
                            </span>

                            {activeFilters.map(filter => (
                                <FilterChip
                                    key={filter.key}
                                    label={filter.label}
                                    onRemove={filter.remove}
                                />
                            ))}
                        </div>
                    )}

                    {/* Share filtered results */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">

                        <p className="text-xs leading-relaxed text-slate-500">
                            Your search settings are saved in the
                            page URL and can be shared with others.
                        </p>

                        <button
                            type="button"
                            onClick={shareResults}
                            className="inline-flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-100"
                        >
                            {copied ? (
                                <>
                                    <Check className="h-4 w-4" />
                                    Link copied
                                </>
                            ) : (
                                <>
                                    <Share2 className="h-4 w-4" />
                                    Share results
                                </>
                            )}
                        </button>
                    </div>

                    {shareError && (
                        <p
                            role="alert"
                            className="mt-3 text-sm text-red-600"
                        >
                            {shareError}
                        </p>
                    )}

                    <span
                        role="status"
                        className="sr-only"
                    >
                        {copied ? "Results link copied" : ""}
                    </span>
                </section>

                {/* Report results */}
                <section
                    id="report-results"
                    className="mt-8 scroll-mt-32"
                    aria-busy={loading}
                >

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

                        <div aria-live="polite">
                            <h2 className="font-display text-xl font-bold text-brand-900">
                                Community reports
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                {loading
                                    ? "Loading matching reports..."
                                    : error
                                        ? "Reports unavailable"
                                        : invalidDateRange || missingCustomDates
                                            ? "Select a valid date range"
                                            : `${pagination.totalReports} matching ${
                                                pagination.totalReports === 1
                                                    ? "report"
                                                    : "reports"
                                            }`
                                }
                            </p>
                        </div>

                        <label className="flex items-center gap-2 text-sm text-slate-600">

                            Show

                            <select
                                value={pageSize}
                                onChange={event =>
                                    changePageSize(event.target.value)
                                }
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-brand-500"
                            >
                                {validPageSizes.map(size => (
                                    <option
                                        key={size}
                                        value={size}
                                    >
                                        {size}
                                    </option>
                                ))}
                            </select>

                            per page
                        </label>
                    </div>

                    {/* Invalid date state */}
                    {invalidDateRange || missingCustomDates ? (
                        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">

                            <CalendarDays className="mx-auto mb-4 h-10 w-10 text-brand-500" />

                            <h3 className="text-lg font-bold text-brand-900">
                                Select a valid date range
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Your matching reports will appear here.
                            </p>
                        </div>

                    ) : loading ? (

                        /* Loading state */
                        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">

                            <LoaderCircle className="mx-auto mb-4 h-10 w-10 animate-spin text-brand-500" />

                            <h3 className="font-semibold text-brand-900">
                                Loading community reports
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Retrieving the latest matching updates.
                            </p>
                        </div>

                    ) : error ? (

                        /* Error state */
                        <div
                            role="alert"
                            className="rounded-2xl border border-red-100 bg-white px-6 py-16 text-center"
                        >

                            <AlertCircle className="mx-auto mb-4 h-10 w-10 text-red-500" />

                            <h3 className="text-lg font-bold text-brand-900">
                                Unable to load reports
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={refreshReports}
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800"
                            >
                                <RefreshCw className="h-4 w-4" />
                                Try again
                            </button>
                        </div>

                    ) : reports.length === 0 ? (

                        /* Empty results state */
                        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">

                            <SearchX className="mx-auto mb-4 h-12 w-12 text-slate-300" />

                            <h3 className="text-lg font-bold text-brand-900">
                                No matching reports
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                                We could not find reports matching your
                                selected search and filters. Try changing
                                your search or clearing the filters.
                            </p>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-5 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800"
                            >
                                Clear filters
                            </button>
                        </div>

                    ) : (

                        /* Matching reports */
                        <>
                            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                {reports.map(report => (
                                    <ReportCard
                                        key={report.id}
                                        report={report}
                                    />
                                ))}
                            </div>

                            <div className="mt-6 text-center text-sm text-slate-500">
                                Showing {firstResult}–{lastResult} of{" "}
                                {pagination.totalReports} matching reports
                            </div>

                            <Pagination
                                pagination={pagination}
                                page={page}
                                onPageChange={changePage}
                                loading={loading}
                            />
                        </>
                    )}
                </section>

                {/* Community information disclaimer */}
                <section className="mt-10 rounded-2xl border border-brand-100 bg-brand-50 p-5">

                    <div className="flex items-start gap-3">

                        <ShieldAlert className="mt-1 h-6 w-6 shrink-0 text-brand-600" />

                        <div>
                            <h3 className="font-semibold text-brand-900">
                                About these electricity updates
                            </h3>

                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                GridWatch-GH is an independent,
                                community-powered electricity monitoring
                                platform. Statistics represent submitted
                                reports, not independently measured
                                electricity conditions. Multiple reports
                                may describe the same electricity event.
                            </p>

                            <Link
                                to="/safety"
                                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
                            >
                                Visit the Safety Centre
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
