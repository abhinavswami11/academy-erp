import {
  createStudent as createStudentRepository,
  deleteStudent as deleteStudentRepository,
  getStudentById as getStudentByIdRepository,
  getStudents as getStudentsRepository,
  updateStudent as updateStudentRepository,
} from "../../../repositories/student.repository";

import {
  removeStudentAllocation,
} from "../../hostel/services/hostel.service";

import type {
  CreateStudentInput,
  Student,
} from "../../students/types/student.types";

export async function getStudents(): Promise<Student[]> {
  return getStudentsRepository();
}

export async function getStudentById(
  id: string,
): Promise<Student | undefined> {
  return getStudentByIdRepository(id);
}

export async function createStudent(
  input: CreateStudentInput,
): Promise<Student> {
  return createStudentRepository(input);
}

export async function updateStudent(
  id: string,
  data: Partial<CreateStudentInput>,
): Promise<void> {
  await updateStudentRepository(id, data);
}

export async function deleteStudent(
  id: string,
): Promise<void> {
  await deleteStudentRepository(id);
  removeStudentAllocation(id);
}