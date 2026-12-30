import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
} from "lucide-react";

import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import PageHeader from "../../../components/ui/PageHeader";
import StudentProfile from "../components/StudentProfile";
import {
  archiveStudent,
  getStudentById,
  updateStudent,
} from "../services/student.service";

import type { Student } from "../types/student.types";

export default function StudentProfilePage() {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();

  const [student, setStudent] = useState<Student | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] =
    useState(false);

  useEffect(() => {
    async function loadStudent() {
      if (!studentId) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        const data = await getStudentById(studentId);

        setStudent(data);
      } catch (err) {
        console.error("Failed to load student:", err);
        setStudent(undefined);
      } finally {
        setIsLoading(false);
      }
    }

    void loadStudent();
  }, [studentId]);

  if (isLoading) {
    return (
      <div>
        <Button
          variant="ghost"
          onClick={() => navigate("/students")}
          className="mb-4 -ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Button>

        <Card className="px-6 py-12 text-center">
          <p className="text-sm text-slate-500">
            Loading student...
          </p>
        </Card>
      </div>
    );
  }

  if (!student) {
    return (
      <div>
        <Button
          variant="ghost"
          onClick={() => navigate("/students")}
          className="mb-4 -ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Button>

        <Card className="px-6 py-12 text-center">
          <p className="text-sm text-slate-500">
            Student not found.
          </p>
        </Card>
      </div>
    );
  }

  const handleArchiveToggle = async () => {
    const shouldArchive = student.isArchived !== true;
    if (
      shouldArchive &&
      !window.confirm(
        `Archive ${student.fullName}? Their fees, payments, attendance, bookings, and other history will be kept.`,
      )
    ) {
      return;
    }

    try {
      await archiveStudent(
        student.id,
        shouldArchive,
      );
      setStudent({
        ...student,
        isArchived: shouldArchive,
      });
    } catch (err) {
      console.error(
        "Failed to update student archive status:",
        err,
      );
      window.alert(
        "Failed to update student archive status.",
      );
    }
  };

  const handleStatusChange = async (
    status: Student["status"],
  ) => {
    if (!student || student.status === status) {
      return;
    }

    try {
      setIsUpdatingStatus(true);
      await updateStudent(student.id, { status });
      setStudent({ ...student, status });
    } catch (err) {
      console.error(
        "Failed to update student status:",
        err,
      );
      window.alert(
        "Failed to update student status.",
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          onClick={() => navigate("/students")}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Button>

        <Button
          variant="outline"
          onClick={() => void handleArchiveToggle()}
          className="border-amber-200 text-amber-700 hover:border-amber-300 hover:bg-amber-50"
        >
          {student.isArchived ? (
            <>
              <ArchiveRestore className="h-4 w-4" />
              Restore Student
            </>
          ) : (
            <>
              <Archive className="h-4 w-4" />
              Archive Student
            </>
          )}
        </Button>
      </div>

      <PageHeader
        title={student.fullName}
        description={
          student.isArchived
            ? "Archived student profile — history is retained"
            : "Student profile"
        }
      />

      <div className="mb-6 flex items-center gap-3">
        <label
          htmlFor="student-status"
          className="text-sm font-medium text-slate-700"
        >
          Student status
        </label>
        <select
          id="student-status"
          value={student.status}
          disabled={isUpdatingStatus}
          onChange={(event) =>
            void handleStatusChange(
              event.target.value as Student["status"],
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm capitalize text-slate-700 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="left">Left</option>
        </select>
        {isUpdatingStatus && (
          <span className="text-xs text-slate-500">
            Saving...
          </span>
        )}
      </div>

      <StudentProfile student={student} />
    </div>
  );
}