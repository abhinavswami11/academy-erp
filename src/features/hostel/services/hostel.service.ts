import {
  allocateStudent as allocateStudentRepository,
  getAllocations as getAllocationsRepository,
  vacateStudent as vacateStudentRepository,
} from "../../../repositories/hostel.repository";
import type { HostelAllocation } from "../types/hostel.types";

export const TOTAL_BEDS = 40;

export async function getAllocations(): Promise<
  HostelAllocation[]
> {
  return getAllocationsRepository();
}

export async function allocateStudent(
  allocation: HostelAllocation,
): Promise<HostelAllocation> {
  return allocateStudentRepository(allocation);
}

export async function vacateStudent(
  allocationId: string,
): Promise<boolean> {
  return vacateStudentRepository(allocationId);
}

// export function getOccupiedBeds(): number {
//   return allocations.filter(
//     (allocation) => allocation.status === "occupied",
//   ).length;
// }