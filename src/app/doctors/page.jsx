"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { publicRequest } from "@/lib/api";
import { DEPARTMENTS } from "@/lib/constants";
import DoctorCard from "@/components/DoctorCard";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import Loading from "@/components/Loading";
import Pagination from "@/components/Pagination";

function DoctorsCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    department: searchParams.get("department") || "",
    location: searchParams.get("location") || "",
    minFee: searchParams.get("minFee") || "",
    maxFee: searchParams.get("maxFee") || "",
    sort: searchParams.get("sort") || "newest",
  });
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));
  const [data, setData] = useState({ doctors: [], pagination: { total: 0, page: 1, totalPages: 1 } });
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const buildQuery = useCallback((currentFilters, currentPage) => {
    const params = new URLSearchParams();
    Object.entries(currentFilters).forEach(([key, value]) => {
      if (value !== "" && value !== undefined) params.set(key, value);
    });
    params.set("page", String(currentPage));
    params.set("limit", "9");
    return params.toString();
  }, []);

  const loadDoctors = useCallback(() => {
    setStatus("loading");
    publicRequest(`/api/doctors?${buildQuery(filters, page)}`)
      .then((result) => {
        setData(result);
        setStatus("ready");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  }, [buildQuery, filters, page]);

  useEffect(() => {
    loadDoctors();
    router.replace(`/doctors?${buildQuery(filters, page)}`, { scroll: false });
  }, [loadDoctors, router, buildQuery, filters, page]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ search: "", department: "", location: "", minFee: "", maxFee: "", sort: "newest" });
    setPage(1);
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><SlidersHorizontal size={15} /> Specialist Catalog</span>
          <h1>Find a verified specialist</h1>
          <p>Filter approved doctors by department, consultation fee and location. Every profile is reviewed before appearing in the catalog.</p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <form
            className="filter-bar"
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              loadDoctors();
            }}
          >
            <div>
              <label htmlFor="doctor-search">Search</label>
              <input
                id="doctor-search"
                type="text"
                placeholder="Name, specialty or condition"
                value={filters.search}
                onChange={(event) => updateFilter("search", event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="department-filter">Department</label>
              <select
                id="department-filter"
                value={filters.department}
                onChange={(event) => updateFilter("department", event.target.value)}
              >
                <option value="">All departments</option>
                {DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="location-filter">Location</label>
              <input
                id="location-filter"
                type="text"
                placeholder="City or area"
                value={filters.location}
                onChange={(event) => updateFilter("location", event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="min-fee">Min fee</label>
              <input
                id="min-fee"
                type="number"
                min="0"
                placeholder="0"
                value={filters.minFee}
                onChange={(event) => updateFilter("minFee", event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="max-fee">Max fee</label>
              <input
                id="max-fee"
                type="number"
                min="0"
                placeholder="Any"
                value={filters.maxFee}
                onChange={(event) => updateFilter("maxFee", event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="sort-order">Sort by</label>
              <select
                id="sort-order"
                value={filters.sort}
                onChange={(event) => updateFilter("sort", event.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="fee_asc">Fee: low to high</option>
                <option value="fee_desc">Fee: high to low</option>
                <option value="rating_desc">Highest rated</option>
              </select>
            </div>
            <div className="filter-actions">
              <button type="submit" className="btn btn-primary btn-small"><Search size={15} /> Apply</button>
              <button type="button" className="btn btn-outline btn-small" onClick={clearFilters} title="Clear filters">
                <RotateCcw size={15} />
              </button>
            </div>
          </form>

          <div className="panel-head" style={{ marginTop: 24, marginBottom: 16 }}>
            <h2>
              {status === "ready" ? `${data.pagination.total} specialist${data.pagination.total === 1 ? "" : "s"} found` : "Loading results"}
            </h2>
            <span className="muted-inline"><Filter size={14} /> Server-side filtering &amp; pagination</span>
          </div>

          {status === "loading" && <Loading text="Searching specialists..." />}
          {status === "error" && <ErrorState message={error} onRetry={loadDoctors} />}
          {status === "ready" && data.doctors.length === 0 && (
            <EmptyState
              title="No specialists match these filters"
              description="Try widening the fee range, clearing the location or choosing another department."
              action={<button type="button" className="btn btn-primary btn-small" onClick={clearFilters}>Clear filters</button>}
            />
          )}
          {status === "ready" && data.doctors.length > 0 && (
            <>
              <div className="grid-3">
                {data.doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
              </div>
              <Pagination pagination={data.pagination} onPageChange={setPage} />
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<Loading text="Loading specialist catalog..." />}>
      <DoctorsCatalog />
    </Suspense>
  );
}
