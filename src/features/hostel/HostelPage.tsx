import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { Plus } from "lucide-react";

import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";

import HostelSummaryCards from "./components/HostelSummaryCards";
import HostelAllocationForm from "./components/HostelAllocationForm";
import HostelTable from "./components/HostelTable";

import {
  allocateStudent,
  getAllocations,
  TOTAL_BEDS,
  vacateStudent,
} from "./services/hostel.service";

import type { HostelAllocation } from "./types/hostel.types";

export default function HostelPage() {
  const [allocations, setAllocations] =
    useState<HostelAllocation[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [showForm, setShowForm] =
    useState(false);

  const [search, setSearch] =
    useState("");

  useEffect(() => {
    async function loadAllocations() {
      try {
        const data = await getAllocations();
        setError(null);
        setAllocations(data);
      } catch (loadError) {
        console.error(
          "Failed to load hostel allocations:",
          loadError,
        );
        setError("Failed to load hostel allocations.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadAllocations();
  }, []);

  const occupiedBeds = useMemo(
    () =>
      allocations.filter(
        (allocation) =>
          allocation.status === "occupied",
      ).length,
    [allocations],
  );

  const filteredAllocations = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    return allocations.filter(
      (allocation) =>
        allocation.status === "occupied" &&
        (query.length === 0 ||
          allocation.studentName
            .toLowerCase()
            .includes(query) ||
          allocation.batch
            .toLowerCase()
            .includes(query) ||
          allocation.roomNumber
            .toLowerCase()
            .includes(query)),
    );
  }, [allocations, search]);

  async function handleAllocate(
    allocation: HostelAllocation,
  ) {
    try {
      setIsSaving(true);
      await allocateStudent(allocation);
      setAllocations(await getAllocations());
      setShowForm(false);
    } catch (saveError) {
      console.error(
        "Failed to allocate hostel bed:",
        saveError,
      );
      window.alert(
        saveError instanceof Error
          ? saveError.message
          : "Failed to allocate hostel bed.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleVacate(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to vacate this bed?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setIsSaving(true);
      await vacateStudent(id);
      setAllocations(await getAllocations());
    } catch (saveError) {
      console.error(
        "Failed to vacate hostel bed:",
        saveError,
      );
      window.alert("Failed to vacate hostel bed.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="Hostel"
          description="Manage hostel residents, rooms, and bed allocations."
        />

        <Button
          onClick={() => setShowForm(true)}
          disabled={isSaving || isLoading}
        >
          <Plus className="h-4 w-4" />
          Allocate Bed
        </Button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading hostel allocations...
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div className="space-y-6">
            <HostelSummaryCards
              totalBeds={TOTAL_BEDS}
              occupiedBeds={occupiedBeds}
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search student, batch or room..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-primary sm:max-w-md"
              />
            </div>

            <HostelTable
              allocations={filteredAllocations}
              onVacate={handleVacate}
              isSaving={isSaving}
            />
          </div>

          {showForm && (
            <HostelAllocationForm
              onSubmit={handleAllocate}
              onClose={() =>
                setShowForm(false)
              }
            />
          )}
        </>
      )}
    </div>
  );
}