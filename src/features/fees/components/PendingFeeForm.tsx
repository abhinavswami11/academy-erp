import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";

import Button from "../../../components/ui/Button";
import { getStudents } from "../../students/services/student.service";
import type { Student } from "../../students/types/student.types";

export interface CreatePendingFeeInput {
  studentId: string;
  amountDue: number;
  month: number;
  year: number;
  description: string;
}

interface PendingFeeFormProps {
  onSubmit: (input: CreatePendingFeeInput) => void;
  onCancel: () => void;
}

export default function PendingFeeForm({
  onSubmit,
  onCancel,
}: PendingFeeFormProps) {
  const today = new Date();
  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState(
    String(today.getMonth() + 1),
  );
  const [year, setYear] = useState(
    String(today.getFullYear()),
  );
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadStudents() {
      try {
        setStudents(await getStudents());
      } catch (error) {
        console.error("Failed to load students:", error);
        window.alert("Failed to load students.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadStudents();
  }, []);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const amountDue = Number(amount);

    if (!studentId) {
      window.alert("Select a student.");
      return;
    }

    if (!amountDue || amountDue <= 0) {
      window.alert("Enter a valid pending fee amount.");
      return;
    }

    onSubmit({
      studentId,
      amountDue,
      month: Number(month),
      year: Number(year),
      description: description.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Add Pending Fee
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add a manual outstanding fee for a student.
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 px-6 py-5"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Student *
            </label>
            <select
              required
              value={studentId}
              onChange={(event) =>
                setStudentId(event.target.value)
              }
              disabled={isLoading}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
            >
              <option value="">
                {isLoading
                  ? "Loading students..."
                  : "Select a student"}
              </option>
              {students
                .filter(
                  (student) =>
                    student.status === "active" &&
                    student.isArchived !== true,
                )
                .map((student) => (
                  <option
                    key={student.id}
                    value={student.id}
                  >
                    {student.fullName}
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Amount *
              </label>
              <input
                type="number"
                min="1"
                required
                value={amount}
                onChange={(event) =>
                  setAmount(event.target.value)
                }
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Month *
              </label>
              <select
                required
                value={month}
                onChange={(event) =>
                  setMonth(event.target.value)
                }
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
              >
                {Array.from(
                  { length: 12 },
                  (_, index) => index + 1,
                ).map((value) => (
                  <option
                    key={value}
                    value={value}
                  >
                    {new Date(
                      2000,
                      value - 1,
                    ).toLocaleDateString(
                      "en-IN",
                      { month: "long" },
                    )}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Year *
              </label>
              <input
                type="number"
                min="2000"
                max="2100"
                required
                value={year}
                onChange={(event) =>
                  setYear(event.target.value)
                }
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Description
            </label>
            <input
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Example: Uniform, exam fee, transport..."
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button type="submit">
              Add Pending Fee
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
