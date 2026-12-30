import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";

import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import PageHeader from "../../../components/ui/PageHeader";
import StudentProfile from "../components/StudentProfile";
import {
  deleteStudent,
  getStudentById,
} from "../services/student.service";

import type { Student } from "../types/student.types";

export default function StudentProfilePage() {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();

  const [student, setStudent] = useState<Student | undefined>();
  const [isLoading, setIsLoading] = useState(true);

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

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.fullName}? This will also remove their fees, payments, attendance, turf bookings, and hostel allocation.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteStudent(student.id);
      navigate("/students", {
        replace: true,
      });
    } catch (err) {
      console.error(
        "Failed to delete student:",
        err,
      );
      window.alert(
        "Failed to delete student.",
      );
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
          onClick={() => void handleDelete()}
          className="border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4" />
          Delete Student
        </Button>
      </div>

      <PageHeader
        title={student.fullName}
        description="Student profile"
      />

      <StudentProfile student={student} />
    </div>
  );
}