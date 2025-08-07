import {
  users,
  employees,
  requests,
  payroll,
  type User,
  type UpsertUser,
  type Employee,
  type InsertEmployee,
  type Request,
  type InsertRequest,
  type Payroll,
  type InsertPayroll,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Employee operations
  getEmployee(userId: string): Promise<Employee | undefined>;
  getEmployeeById(id: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee>;
  getAllEmployees(): Promise<Employee[]>;
  
  // Request operations
  createRequest(request: InsertRequest): Promise<Request>;
  getRequestsByEmployee(employeeId: string): Promise<Request[]>;
  getAllRequests(): Promise<Request[]>;
  updateRequestStatus(id: string, status: "pending" | "approved" | "rejected", approvedBy?: string, rejectedReason?: string): Promise<Request>;
  
  // Payroll operations
  getPayrollByEmployee(employeeId: string, month?: number, year?: number): Promise<Payroll[]>;
  createPayroll(payrollData: InsertPayroll): Promise<Payroll>;
  
  // Statistics
  getEmployeeStats(): Promise<{
    totalEmployees: number;
    pendingRequests: number;
    newHires: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Employee operations
  async getEmployee(userId: string): Promise<Employee | undefined> {
    const [employee] = await db
      .select()
      .from(employees)
      .where(eq(employees.userId, userId));
    return employee;
  }

  async getEmployeeById(id: string): Promise<Employee | undefined> {
    const [employee] = await db
      .select()
      .from(employees)
      .where(eq(employees.id, id));
    return employee;
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const [newEmployee] = await db
      .insert(employees)
      .values(employee)
      .returning();
    return newEmployee;
  }

  async updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee> {
    const [updatedEmployee] = await db
      .update(employees)
      .set({ ...employee, updatedAt: new Date() })
      .where(eq(employees.id, id))
      .returning();
    return updatedEmployee;
  }

  async getAllEmployees(): Promise<Employee[]> {
    return await db.select().from(employees).orderBy(employees.fullName);
  }

  // Request operations
  async createRequest(request: InsertRequest): Promise<Request> {
    const [newRequest] = await db
      .insert(requests)
      .values(request)
      .returning();
    return newRequest;
  }

  async getRequestsByEmployee(employeeId: string): Promise<Request[]> {
    return await db
      .select()
      .from(requests)
      .where(eq(requests.employeeId, employeeId))
      .orderBy(desc(requests.createdAt));
  }

  async getAllRequests(): Promise<Request[]> {
    return await db
      .select()
      .from(requests)
      .orderBy(desc(requests.createdAt));
  }

  async updateRequestStatus(
    id: string, 
    status: "pending" | "approved" | "rejected", 
    approvedBy?: string, 
    rejectedReason?: string
  ): Promise<Request> {
    const updateData: any = { 
      status, 
      updatedAt: new Date() 
    };
    
    if (status === "approved" && approvedBy) {
      updateData.approvedBy = approvedBy;
      updateData.approvedAt = new Date();
    }
    
    if (status === "rejected" && rejectedReason) {
      updateData.rejectedReason = rejectedReason;
    }

    const [updatedRequest] = await db
      .update(requests)
      .set(updateData)
      .where(eq(requests.id, id))
      .returning();
    return updatedRequest;
  }

  // Payroll operations
  async getPayrollByEmployee(employeeId: string, month?: number, year?: number): Promise<Payroll[]> {
    if (month && year) {
      return await db
        .select()
        .from(payroll)
        .where(and(
          eq(payroll.employeeId, employeeId),
          eq(payroll.month, month),
          eq(payroll.year, year)
        ))
        .orderBy(desc(payroll.year), desc(payroll.month));
    }

    return await db
      .select()
      .from(payroll)
      .where(eq(payroll.employeeId, employeeId))
      .orderBy(desc(payroll.year), desc(payroll.month));
  }

  async createPayroll(payrollData: InsertPayroll): Promise<Payroll> {
    const [newPayroll] = await db
      .insert(payroll)
      .values(payrollData)
      .returning();
    return newPayroll;
  }

  // Statistics
  async getEmployeeStats(): Promise<{
    totalEmployees: number;
    pendingRequests: number;
    newHires: number;
  }> {
    const totalEmployees = (await db.select().from(employees)).length;
    const pendingRequests = (await db
      .select()
      .from(requests)
      .where(eq(requests.status, "pending"))
    ).length;
    
    // Get new hires from the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const newHires = (await db
      .select()
      .from(employees)
      .where(eq(employees.createdAt, thirtyDaysAgo))
    ).length;

    return { totalEmployees, pendingRequests, newHires };
  }
}

export const storage = new DatabaseStorage();
