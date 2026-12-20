
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
    Zap,
    ZapOff,
    Activity,
    Search,
    RefreshCw,
    ShieldCheck,
    ShieldAlert,
    FileText,
    Users,
    Plus,
    Eye,
    Pencil,
    Trash2,
    CalendarDays,
    Clock,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    LoaderCircle,
    SlidersHorizontal,
    SearchX,
    X,
    CheckCircle2,
    ArrowRight
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const defaultFilters = {
    search: "",
    status: "all",
    verified: "all",
    dateRange: "all",
    startDate: "",
    endDate: "",
    sort: "newest"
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

    return Number.isSafeInteger(number) &&
        number <= 1000000
        ? number
        : 1;
}

// Retrieve filter settings from the URL
function readUrlState(params) {
    const status = params.get("status");
    const verified = params.get("verified");
    const dateRange = params.get("dateRange");
    const sort = params.get("sort");

    const selectedDateRange =
        validDateRanges.includes(dateRange)
            ? dateRange
            : "all";

    const startDate = params.get("startDate");
    const endDate = params.get("endDate");

    const rawLimit = params.get("limit");

    const limit =
        rawLimit && /^[1-9]\d*$/.test(rawLimit)
            ? Number(rawLimit)
            : 10;

    return {
        filters: {
            search: (
                params.get("search") || ""
            ).slice(0, 250),

            status: validStatuses.includes(status)
                ? status
                : "all",

            verified: validVerification.includes(verified)
                ? verified
                : "all",

            dateRange: selectedDateRange,

            startDate:
                selectedDateRange === "custom" &&
                isValidDate(startDate)
                    ? startDate
                    : "",

            endDate:
                selectedDateRange === "custom" &&
                isValidDate(endDate)
                    ? endDate
                    : "",

            sort: validSorts.includes(sort)
                ? sort
                : "newest"
        },

        page: parsePage(params.get("page")),

        pageSize: validPageSizes.includes(limit)
            ? limit
            : 10
    };
}

// Build clean URL parameters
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

function formatReference(id) {
    return `GW-${String(id).padStart(6, "0")}`;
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

function getConfirmationCount(report) {
    const count = Number(report.confirmation_count);

    return Number.isFinite(count) && count >= 0
        ? count
        : 0;
}

function isVerified(report) {
    return report.is_verified === true ||
        report.is_verified === "true";
}

// Check whether a report matches the selected date range
function matchesDate(report, filters, now) {
    if (filters.dateRange === "all") {
        return true;
    }

    const reportDate = new Date(report.created_at);

    if (Number.isNaN(reportDate.getTime())) {
        return false;
    }

    const reportTime = reportDate.getTime();
    const nowTime = now.getTime();

    const day = 24 * 60 * 60 * 1000;

    switch (filters.dateRange) {

        case "today": {
            // Ghana uses UTC throughout the year
            const start = new Date(nowTime);

            start.setUTCHours(0, 0, 0, 0);

            return reportTime >= start.getTime() &&
                reportTime < start.getTime() + day;
        }

        case "24hours":
            return reportTime >= nowTime - day &&
                reportTime <= nowTime;

        case "7days":
            return reportTime >= nowTime - 7 * day &&
                reportTime <= nowTime;

        case "30days":
            return reportTime >= nowTime - 30 * day &&
                reportTime <= nowTime;

        case "custom": {
            if (filters.startDate) {
                const start = new Date(
                    filters.startDate + "T00:00:00Z"
                ).getTime();

                if (reportTime < start) {
                    return false;
                }
            }

            if (filters.endDate) {
                const end = new Date(
                    filters.endDate + "T00:00:00Z"
                ).getTime() + day;

                if (reportTime >= end) {
                    return false;
                }
            }

            return true;
        }

        default:
            return true;
    }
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

function PersonalReportCard({
    report,
    onRemove,
    returnTo
}) {
    const config = statusConfig[report.status] || {
        icon: Activity,
        color: "text-slate-600",
        background: "bg-slate-100",
        border: "border-slate-200"
    };

    const StatusIcon = config.icon;

    const confirmationCount =
        getConfirmationCount(report);

    return (
        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">

            <div className="flex items-start justify-between gap-3">

                <div className={`rounded-xl p-3 ${config.background}`}>
                    <StatusIcon className={`h-6 w-6 ${config.color}`} />
                </div>

                {isVerified(report) ? (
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

                    <CalendarDays className="h-4 w-4 shrink-0 text-brand-500" />

                    <span>
                        {formatDate(report.created_at)}
                    </span>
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

                <div className="flex items-center gap-2">

                    <Users className="h-4 w-4 shrink-0 text-brand-500" />

                    <span>
                        {confirmationCount}{" "}
                        {confirmationCount === 1
                            ? "community confirmation"
                            : "community confirmations"}
                    </span>
                </div>
            </div>

            <div className="mt-5 flex-1 rounded-xl bg-slate-50 p-4">

                <p className="line-clamp-3 break-words text-sm leading-relaxed text-slate-600">
                    {report.notes || "No additional notes provided."}
                </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">

                <Link
                    to={`/outages/${report.id}`}
                    state={{ from: returnTo }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                    <Eye className="h-4 w-4" />

                    View
                </Link>

                <Link
                    to={`/my-reports/${report.id}/edit`}
                    state={{ from: returnTo }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-brand-100 bg-brand-50 px-2 py-2.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                >
                    <Pencil className="h-4 w-4" />

                    Edit
                </Link>

                <button
                    type="button"
                    onClick={() => onRemove(report)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-100 bg-red-50 px-2 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                    <Trash2 className="h-4 w-4" />

                    Remove
                </button>
            </div>
        </article>
    );
}

function Pagination({
    page,
    totalPages,
    onPageChange
}) {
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
            aria-label="Personal reports pagination"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >

            <button
                type="button"
                disabled={page <= 1}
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
                        aria-current={
                            page === number
                                ? "page"
                                : undefined
                        }
                        onClick={() => onPageChange(number)}
                        className={`min-w-10 rounded-xl border px-3 py-2.5 text-sm font-semibold ${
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
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Next

                <ChevronRight className="h-4 w-4" />
            </button>
        </nav>
    );
}

function RemoveDialog({
    report,
    removing,
    error,
    onCancel,
    onConfirm
}) {
    if (!report) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => {
                if (!removing) onCancel();
            }}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="remove-report-title"
                onClick={event => event.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >

                <div className="mb-4 flex items-start justify-between">

                    <div className="rounded-2xl bg-red-50 p-4">
                        <Trash2 className="h-7 w-7 text-red-600" />
                    </div>

                    <button
                        type="button"
                        disabled={removing}
                        onClick={onCancel}
                        aria-label="Close removal dialog"
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <h2
                    id="remove-report-title"
                    className="font-display text-xl font-bold text-brand-900"
                >
                    Remove this report?
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    This report will be removed from your dashboard
                    and the public community reports page.
                    You will not be able to restore it yourself.
                </p>

                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">

                    <p className="text-xs text-slate-400">
                        {formatReference(report.id)}
                    </p>

                    <p className="mt-1 font-semibold capitalize text-brand-900">
                        {report.area}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                        {report.status}
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                <div className="mt-6 grid grid-cols-2 gap-3">

                    <button
                        type="button"
                        autoFocus
                        disabled={removing}
                        onClick={onCancel}
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={removing}
                        onClick={onConfirm}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        {removing ? (
                            <>
                                <LoaderCircle className="h-4 w-4 animate-spin" />

                                Removing...
                            </>
                        ) : (
                            <>
                                <Trash2 className="h-4 w-4" />

                                Remove report
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function MyReports() {

    const { user } = useAuth();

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
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [refreshKey, setRefreshKey] = useState(0);
    const [lastUpdated, setLastUpdated] = useState(null);

    const [selectedReport, setSelectedReport] =
        useState(null);

    const [removing, setRemoving] = useState(false);
    const [removeError, setRemoveError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [loadedUserId, setLoadedUserId] =
        useState(null);

    const userId = user?.id;

    const returnTo = `/my-reports${
        urlString ? `?${urlString}` : ""
    }`;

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

    const hasLoaded =
        userId != null &&
        loadedUserId === String(userId);

    const personalReports = useMemo(() => {
        return hasLoaded ? reports : [];
    }, [hasLoaded, reports]);

    const firstName =
        user?.full_name?.trim().split(/\s+/)[0] ||
        "Community member";

    // Automatically correct invalid URL parameters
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

    // Load the authenticated user's personal reports
    useEffect(() => {
        if (userId == null) {
            setReports([]);
            setLoadedUserId(null);
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        async function loadReports() {
            setLoading(true);
            setError("");

            try {
                const response = await api.get(
                    "/outages/my-reports",
                    {
                        signal: controller.signal
                    }
                );

                if (controller.signal.aborted) return;

                const data = Array.isArray(response.data)
                    ? response.data
                    : response.data?.reports;

                if (!Array.isArray(data)) {
                    throw new Error(
                        "Unexpected personal reports response"
                    );
                }

                // Additional frontend ownership check.
                // The backend remains responsible for authorization.
                const ownedReports = data.filter(report =>
                    String(report.user_id) === String(userId) &&
                    report.is_deleted !== true
                );

                setReports(ownedReports);
                setLoadedUserId(String(userId));
                setLastUpdated(new Date());

            } catch (err) {
                if (controller.signal.aborted) return;

                setReports([]);
                setLoadedUserId(null);

                setError(
                    err.response?.data?.message ||
                    "Unable to load your reports. Please try again."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadReports();

        return () => controller.abort();

    }, [userId, refreshKey]);

    // Clear removal success feedback automatically
    useEffect(() => {
        if (!successMessage) return;

        const timer = setTimeout(() => {
            setSuccessMessage("");
        }, 5000);

        return () => clearTimeout(timer);

    }, [successMessage]);

    // Allow Escape to close the removal dialog
    useEffect(() => {
        if (!selectedReport) return;

        function handleKeyDown(event) {
            if (event.key === "Escape" && !removing) {
                setSelectedReport(null);
                setRemoveError("");
            }
        }

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

            document.body.style.overflow =
                previousOverflow;
        };

    }, [selectedReport, removing]);

    // Statistics are calculated from all active personal reports
    const stats = useMemo(() => {
        return {
            total: personalReports.length,

            verified: personalReports.filter(
                isVerified
            ).length,

            unverified: personalReports.filter(
                report => !isVerified(report)
            ).length,

            confirmations: personalReports.reduce(
                (total, report) =>
                    total + getConfirmationCount(report),
                0
            ),

            powerOn: personalReports.filter(
                report => report.status === "Power On"
            ).length,

            outages: personalReports.filter(
                report => report.status === "Outage"
            ).length,

            lowVoltage: personalReports.filter(
                report => report.status === "Low Voltage"
            ).length
        };

    }, [personalReports]);

    // Search, filter and sort personal reports
    const filteredReports = useMemo(() => {

        if (invalidDateRange || missingCustomDates) {
            return [];
        }

        const search = filters.search
            .trim()
            .toLowerCase();

        const now = new Date();

        const result = personalReports.filter(report => {

            const searchableText = [
                report.area,
                report.notes,
                formatReference(report.id),
                String(report.id)
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !search ||
                searchableText.includes(search);

            const matchesStatus =
                filters.status === "all" ||
                report.status === filters.status;

            const matchesVerification =
                filters.verified === "all" ||
                isVerified(report) ===
                    (filters.verified === "true");

            const matchesSelectedDate =
                matchesDate(report, filters, now);

            return matchesSearch &&
                matchesStatus &&
                matchesVerification &&
                matchesSelectedDate;
        });

        result.sort((a, b) => {

            const aDate =
                new Date(a.created_at).getTime() || 0;

            const bDate =
                new Date(b.created_at).getTime() || 0;

            const newestFirst =
                bDate - aDate ||
                Number(b.id) - Number(a.id);

            switch (filters.sort) {

                case "oldest":
                    return aDate - bDate ||
                        Number(a.id) - Number(b.id);

                case "confirmed":
                    return getConfirmationCount(b) -
                        getConfirmationCount(a) ||
                        newestFirst;

                case "area":
                    return String(a.area || "")
                        .localeCompare(
                            String(b.area || ""),
                            "en",
                            { sensitivity: "base" }
                        ) || newestFirst;

                case "newest":
                default:
                    return newestFirst;
            }
        });

        return result;

    }, [
        personalReports,
        filters,
        invalidDateRange,
        missingCustomDates,
        lastUpdated
    ]);

    // Calculate pagination locally
    const totalPages = Math.max(
        1,
        Math.ceil(
            filteredReports.length / pageSize
        )
    );

    const currentPage = Math.min(
        page,
        totalPages
    );

    const startIndex =
        (currentPage - 1) * pageSize;

    const visibleReports = filteredReports.slice(
        startIndex,
        startIndex + pageSize
    );

    // Correct out-of-range pages after loading or removal
    useEffect(() => {

        if (
            loading ||
            error ||
            !hasLoaded ||
            invalidDateRange ||
            missingCustomDates
        ) {
            return;
        }

        if (page > totalPages) {
            setSearchParams(
                buildUrlParams(
                    filters,
                    totalPages,
                    pageSize
                ),
                { replace: true }
            );
        }

    }, [
        loading,
        error,
        hasLoaded,
        invalidDateRange,
        missingCustomDates,
        page,
        totalPages,
        filters,
        pageSize,
        setSearchParams
    ]);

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
            buildUrlParams(
                updated,
                1,
                pageSize
            ),
            {
                replace: name === "search"
            }
        );
    }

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
            number > totalPages ||
            number === currentPage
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

        document.getElementById("personal-report-results")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
    }

    function openRemoveDialog(report) {
        setSelectedReport(report);
        setRemoveError("");
    }

    function closeRemoveDialog() {
        if (removing) return;

        setSelectedReport(null);
        setRemoveError("");
    }

    // Remove an owned report using the existing backend API
    async function confirmRemove() {

        if (!selectedReport || removing) {
            return;
        }

        const report = selectedReport;

        if (
            String(report.user_id) !== String(userId)
        ) {
            setRemoveError(
                "You can only remove your own reports."
            );

            return;
        }

        setRemoving(true);
        setRemoveError("");

        try {
            await api.delete(
                `/outages/${report.id}`
            );

            setReports(previous =>
                previous.filter(item =>
                    String(item.id) !== String(report.id)
                )
            );

            setSelectedReport(null);

            setSuccessMessage(
                `${formatReference(report.id)} was removed successfully.`
            );

            // Retrieve updated reports from the database
            refreshReports();

        } catch (err) {
            setRemoveError(
                err.response?.data?.message ||
                "Unable to remove this report. Please try again."
            );

        } finally {
            setRemoving(false);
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

            remove: () =>
                updateFilter("verified", "all")
        });
    }

    if (filters.dateRange !== "all") {
        activeFilters.push({
            key: "dateRange",

            label: filters.dateRange === "custom"
                ? `${filters.startDate || "Any start"} to ${filters.endDate || "Any end"}`
                : dateLabels[filters.dateRange],

            remove: () =>
                updateFilter("dateRange", "all")
        });
    }

    const firstResult =
        filteredReports.length > 0
            ? startIndex + 1
            : 0;

    const lastResult = Math.min(
        startIndex + pageSize,
        filteredReports.length
    );

    return (
        <main className="min-h-screen bg-paper">

            {/* Dashboard header */}
            <section className="relative overflow-hidden bg-brand-800 text-white">

                <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-white/5" />

                <div className="absolute -bottom-40 right-40 h-80 w-80 rounded-full bg-white/5" />

                <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">

                    <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                        Your community contributions
                    </p>

                    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">

                        <div>

                            <h1 className="font-display text-3xl font-extrabold sm:text-5xl">
                                My reports
                            </h1>

                            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                                Welcome, {firstName}. Manage your
                                electricity reports, track community
                                confirmations and keep your
                                contributions up to date.
                            </p>
                        </div>

                        <Link
                            to="/report"
                            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3.5 text-sm font-bold text-brand-900 hover:brightness-105"
                        >
                            <Plus className="h-5 w-5" />

                            Create new report
                        </Link>
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

                {/* Success feedback */}
                {successMessage && (
                    <div
                        role="status"
                        className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                    >

                        <CheckCircle2 className="h-5 w-5 shrink-0" />

                        <span className="flex-1">
                            {successMessage}
                        </span>

                        <button
                            type="button"
                            onClick={() => setSuccessMessage("")}
                            aria-label="Dismiss success message"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Personal statistics */}
                <section className="mb-8">

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                        <div>

                            <h2 className="font-display text-xl font-bold text-brand-900">
                                Your reporting activity
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Overview of your active reports
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled={loading || removing}
                            onClick={refreshReports}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-50"
                        >

                            <RefreshCw className={`h-4 w-4 ${
                                loading ? "animate-spin" : ""
                            }`} />

                            Refresh
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

                        <StatCard
                            label="Total reports"
                            value={hasLoaded ? stats.total : null}
                            icon={FileText}
                            color="text-brand-600"
                            background="bg-brand-50"
                        />

                        <StatCard
                            label="Verified reports"
                            value={hasLoaded ? stats.verified : null}
                            icon={ShieldCheck}
                            color="text-emerald-700"
                            background="bg-emerald-50"
                        />

                        <StatCard
                            label="Unverified reports"
                            value={hasLoaded ? stats.unverified : null}
                            icon={ShieldAlert}
                            color="text-amber-700"
                            background="bg-amber-50"
                        />

                        <StatCard
                            label="Confirmations received"
                            value={hasLoaded ? stats.confirmations : null}
                            icon={Users}
                            color="text-blue-700"
                            background="bg-blue-50"
                        />
                    </div>

                    {/* Electricity status summary */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">

                        <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-white p-4">

                            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">

                                <Zap className="h-5 w-5" />

                                Power On
                            </div>

                            <span className="text-lg font-bold text-brand-900">
                                {hasLoaded ? stats.powerOn : "—"}
                            </span>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-red-100 bg-white p-4">

                            <div className="flex items-center gap-2 text-sm font-medium text-red-700">

                                <ZapOff className="h-5 w-5" />

                                Outages
                            </div>

                            <span className="text-lg font-bold text-brand-900">
                                {hasLoaded ? stats.outages : "—"}
                            </span>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-amber-100 bg-white p-4">

                            <div className="flex items-center gap-2 text-sm font-medium text-amber-700">

                                <Activity className="h-5 w-5" />

                                Low Voltage
                            </div>

                            <span className="text-lg font-bold text-brand-900">
                                {hasLoaded ? stats.lowVoltage : "—"}
                            </span>
                        </div>
                    </div>

                    {lastUpdated && hasLoaded && (
                        <p className="mt-3 text-xs text-slate-400">
                            Last refreshed: {formatDate(lastUpdated)}
                        </p>
                    )}
                </section>

                {/* Advanced personal report filters */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                        <div className="flex items-center gap-3">

                            <div className="rounded-xl bg-brand-50 p-3">
                                <SlidersHorizontal className="h-5 w-5 text-brand-600" />
                            </div>

                            <div>

                                <h2 className="font-display text-lg font-bold text-brand-900">
                                    Find your reports
                                </h2>

                                <p className="text-sm text-slate-500">
                                    Search and manage your contributions.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="text-sm font-semibold text-brand-600 hover:underline"
                        >
                            Clear all
                        </button>
                    </div>

                    <label className="block">

                        <span className="mb-2 block text-sm font-semibold text-slate-700">
                            Search personal reports
                        </span>

                        <div className="relative">

                            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                            <input
                                type="search"
                                maxLength={250}
                                value={filters.search}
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

                    {/* Custom dates */}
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
                                <p className="mt-3 text-sm text-red-600">
                                    The start date cannot be later
                                    than the end date.
                                </p>
                            )}

                            {missingCustomDates && (
                                <p className="mt-3 text-sm text-slate-600">
                                    Select at least one date.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Active filter indicators */}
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

                    <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                        Your filter settings are retained in the page
                        URL. Only reports belonging to your account
                        are displayed here.
                    </p>
                </section>

                {/* Personal report results */}
                <section
                    id="personal-report-results"
                    aria-busy={loading}
                    className="mt-8 scroll-mt-32"
                >

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

                        <div aria-live="polite">

                            <h2 className="font-display text-xl font-bold text-brand-900">
                                Your reports
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">

                                {loading
                                    ? "Loading your reports..."
                                    : error
                                        ? "Reports unavailable"
                                        : invalidDateRange || missingCustomDates
                                            ? "Select a valid date range"
                                            : `${filteredReports.length} matching ${
                                                filteredReports.length === 1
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

                    {loading ? (

                        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">

                            <LoaderCircle className="mx-auto mb-4 h-10 w-10 animate-spin text-brand-500" />

                            <h3 className="font-semibold text-brand-900">
                                Loading your reports
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Retrieving your community contributions.
                            </p>
                        </div>

                    ) : error ? (

                        <div
                            role="alert"
                            className="rounded-2xl border border-red-100 bg-white px-6 py-16 text-center"
                        >

                            <AlertCircle className="mx-auto mb-4 h-10 w-10 text-red-500" />

                            <h3 className="text-lg font-bold text-brand-900">
                                Unable to load your reports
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

                    ) : invalidDateRange || missingCustomDates ? (

                        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">

                            <CalendarDays className="mx-auto mb-4 h-10 w-10 text-brand-500" />

                            <h3 className="text-lg font-bold text-brand-900">
                                Select a valid date range
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Your matching reports will appear here.
                            </p>
                        </div>

                    ) : personalReports.length === 0 ? (

                        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">

                            <FileText className="mx-auto mb-4 h-12 w-12 text-slate-300" />

                            <h3 className="text-lg font-bold text-brand-900">
                                No personal reports yet
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                                Submit your first electricity report
                                to contribute useful information to
                                your community.
                            </p>

                            <Link
                                to="/report"
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800"
                            >
                                <Plus className="h-4 w-4" />

                                Create a report
                            </Link>
                        </div>

                    ) : filteredReports.length === 0 ? (

                        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">

                            <SearchX className="mx-auto mb-4 h-12 w-12 text-slate-300" />

                            <h3 className="text-lg font-bold text-brand-900">
                                No matching reports
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                                None of your reports match the
                                selected search and filters.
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

                        <>
                            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

                                {visibleReports.map(report => (
                                    <PersonalReportCard
                                        key={report.id}
                                        report={report}
                                        onRemove={openRemoveDialog}
                                        returnTo={returnTo}
                                    />
                                ))}
                            </div>

                            <div className="mt-6 text-center text-sm text-slate-500">
                                Showing {firstResult}–{lastResult} of{" "}
                                {filteredReports.length} matching reports
                            </div>

                            <Pagination
                                page={currentPage}
                                totalPages={totalPages}
                                onPageChange={changePage}
                            />
                        </>
                    )}
                </section>

                {/* Helpful information */}
                <section className="mt-10 rounded-2xl border border-brand-100 bg-brand-50 p-5">

                    <div className="flex items-start gap-3">

                        <ShieldAlert className="mt-1 h-6 w-6 shrink-0 text-brand-600" />

                        <div>

                            <h3 className="font-semibold text-brand-900">
                                Keep your reports accurate
                            </h3>

                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                Editing an electricity report resets
                                its verification status and existing
                                community confirmations. This helps
                                ensure that confirmations correspond
                                to the latest report information.
                            </p>

                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                Removing a report hides it from
                                public pages and your personal dashboard.
                            </p>

                            <Link
                                to="/outages"
                                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
                            >
                                Explore community reports

                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </section>
            </div>

            {/* Report removal confirmation */}
            <RemoveDialog
                report={selectedReport}
                removing={removing}
                error={removeError}
                onCancel={closeRemoveDialog}
                onConfirm={confirmRemove}
            />
        </main>
    );
}
