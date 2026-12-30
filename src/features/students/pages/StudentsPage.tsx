import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";

import Button from "../../../components/ui/Button";
import PageHeader from "../../../components/ui/PageHeader";
import StudentFilters from "../components/StudentFilters";
import StudentForm from "../components/StudentForm";
import StudentTable from "../components/StudentTable";
import {
  archiveStudent,
  createStudent,
  getStudents,
  updateStudent,
} from "../services/student.service";

import type {
  CreateStudentInput,
  HostelFilter,
  StatusFilter,
  Student,
} from "../types/student.types";

function filterStudents(
  students: Student[],
  search: string,
  statusFilter: StatusFilter,
  archiveFilter: "current" | "archived",
  hostelFilter: HostelFilter,
): Student[] {
  const query = search.trim().toLowerCase();

  return students.filter((student) => {
    const matchesSearch =
      query.length === 0 ||
      student.fullName.toLowerCase().includes(query) ||
      student.batch.toLowerCase().includes(query) ||
      student.phone.includes(query) ||
      student.parentName.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" || student.status === statusFilter;

    const matchesArchive =
      archiveFilter === "archived"
        ? student.isArchived === true
        : student.isArchived !== true;

    const matchesHostel =
      hostelFilter === "all" ||
      (hostelFilter === "hostel" && student.hostelResident) ||
      (hostelFilter === "non-hostel" && !student.hostelResident);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesArchive &&
      matchesHostel
    );
  });
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");
  const [archiveFilter, setArchiveFilter] =
    useState<"current" | "archived">("current");
  const [hostelFilter, setHostelFilter] =
    useState<HostelFilter>("all");

  const [showForm, setShowForm] = useState(false);
  const [updatingStudentId, setUpdatingStudentId] =
    useState<string | null>(null);

  const filteredStudents = useMemo(
    () =>
      filterStudents(
        students,
        search,
        statusFilter,
        archiveFilter,
        hostelFilter,
      ),
    [students, search, statusFilter, archiveFilter, hostelFilter],
  );

  useEffect(() => {
    async function loadStudents() {
      try {
        setIsLoading(true);
        setError(null);

        const data = await getStudents();

        setStudents(data);
      } catch (err) {
        console.error("Failed to load students:", err);
        setError("Failed to load students.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadStudents();
  }, []);

  const handleCreateStudent = async (
    input: CreateStudentInput,
  ) => {
    try {
      const student = await createStudent(input);

      setStudents((current) => [student, ...current]);
      setShowForm(false);
    } catch (err) {
      console.error("Failed to create student:", err);
      window.alert("Failed to create student.");
    }
  };

  const handleArchiveStudent = async (
    student: Student,
  ) => {
    const confirmed = window.confirm(
      `Archive ${student.fullName}? Their student profile will be hidden from current lists, but their fees, payments, attendance, bookings, and other history will be kept.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      await archiveStudent(student.id, true);
      setStudents((current) =>
        current.map((item) =>
          item.id === student.id
            ? { ...item, isArchived: true }
            : item,
        ),
      );
    } catch (err) {
      console.error(
        "Failed to archive student:",
        err,
      );
      window.alert(
        "Failed to archive student.",
      );
    }
  };

  const handleRestoreStudent = async (
    student: Student,
  ) => {
    try {
      await archiveStudent(student.id, false);
      setStudents((current) =>
        current.map((item) =>
          item.id === student.id
            ? { ...item, isArchived: false }
            : item,
        ),
      );
    } catch (err) {
      console.error(
        "Failed to restore student:",
        err,
      );
      window.alert("Failed to restore student.");
    }
  };

  const handleStatusChange = async (
    student: Student,
    status: Student["status"],
  ) => {
    if (student.status === status) {
      return;
    }

    try {
      setUpdatingStudentId(student.id);
      await updateStudent(student.id, { status });
      setStudents((current) =>
        current.map((item) =>
          item.id === student.id
            ? { ...item, status }
            : item,
        ),
      );
    } catch (err) {
      console.error(
        "Failed to update student status:",
        err,
      );
      window.alert(
        "Failed to update student status.",
      );
    } finally {
      setUpdatingStudentId(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="Students"
          description="Manage student profiles, batches, and enrollment records."
        />

        <Button
          onClick={() => setShowForm(true)}
          className="shrink-0 self-start"
        >
          <Plus className="h-4 w-4" />
          Add Student
        </Button>
      </div>

      {isLoading && (
        <div className="mb-4 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Loading students...
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {!isLoading && !error && (
        <>
          <p className="mb-4 text-sm text-slate-500">
            {filteredStudents.length} of {students.length} students
          </p>

          <div className="mb-4">
            <StudentFilters
              search={search}
              statusFilter={statusFilter}
              archiveFilter={archiveFilter}
              hostelFilter={hostelFilter}
              onSearchChange={setSearch}
              onStatusFilterChange={setStatusFilter}
              onArchiveFilterChange={setArchiveFilter}
              onHostelFilterChange={setHostelFilter}
            />
          </div>

          <StudentTable
            students={filteredStudents}
            onArchive={handleArchiveStudent}
            onRestore={handleRestoreStudent}
            onStatusChange={handleStatusChange}
            updatingStudentId={updatingStudentId}
          />
        </>
      )}

      {showForm && (
        <StudentForm
          onSubmit={handleCreateStudent}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}