import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertEmployeeSchema, insertRequestSchema, insertPayrollSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import { nanoid } from "nanoid";

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
      const uniqueName = nanoid() + path.extname(file.originalname);
      cb(null, uniqueName);
    }
  }),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get employee profile if exists
      const employee = await storage.getEmployee(userId);
      
      res.json({ ...user, employee });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Employee routes
  app.get("/api/employees", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "hr") {
        return res.status(403).json({ message: "Access denied" });
      }

      const employees = await storage.getAllEmployees();
      res.json(employees);
    } catch (error) {
      console.error("Error fetching employees:", error);
      res.status(500).json({ message: "Failed to fetch employees" });
    }
  });

  app.post("/api/employees", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "hr") {
        return res.status(403).json({ message: "Access denied" });
      }

      const employeeData = insertEmployeeSchema.parse(req.body);
      const employee = await storage.createEmployee(employeeData);
      res.status(201).json(employee);
    } catch (error: any) {
      console.error("Error creating employee:", error);
      res.status(400).json({ message: error.message || "Failed to create employee" });
    }
  });

  app.put("/api/employees/:id", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      const employee = await storage.getEmployee(req.user.claims.sub);
      
      // HR can update any employee, employees can only update their own profile
      if (user?.role !== "hr" && employee?.id !== req.params.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      const employeeData = insertEmployeeSchema.partial().parse(req.body);
      const updatedEmployee = await storage.updateEmployee(req.params.id, employeeData);
      res.json(updatedEmployee);
    } catch (error: any) {
      console.error("Error updating employee:", error);
      res.status(400).json({ message: error.message || "Failed to update employee" });
    }
  });

  // File upload for employee photos
  app.post("/api/employees/:id/photo", isAuthenticated, upload.single('photo'), async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      const employee = await storage.getEmployee(req.user.claims.sub);
      
      // HR can update any employee photo, employees can only update their own
      if (user?.role !== "hr" && employee?.id !== req.params.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const photoUrl = `/uploads/${req.file.filename}`;
      const updatedEmployee = await storage.updateEmployee(req.params.id, { 
        profilePhotoUrl: photoUrl 
      });
      
      res.json({ photoUrl, employee: updatedEmployee });
    } catch (error: any) {
      console.error("Error uploading photo:", error);
      res.status(400).json({ message: error.message || "Failed to upload photo" });
    }
  });

  // Request routes
  app.get("/api/requests", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      
      if (user?.role === "hr") {
        // HR can see all requests
        const requests = await storage.getAllRequests();
        res.json(requests);
      } else {
        // Employees can only see their own requests
        const employee = await storage.getEmployee(req.user.claims.sub);
        if (!employee) {
          return res.status(404).json({ message: "Employee profile not found" });
        }
        
        const requests = await storage.getRequestsByEmployee(employee.id);
        res.json(requests);
      }
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  app.post("/api/requests", isAuthenticated, async (req: any, res) => {
    try {
      const employee = await storage.getEmployee(req.user.claims.sub);
      if (!employee) {
        return res.status(404).json({ message: "Employee profile not found" });
      }

      const requestData = insertRequestSchema.parse({
        ...req.body,
        employeeId: employee.id,
      });
      
      const request = await storage.createRequest(requestData);
      res.status(201).json(request);
    } catch (error: any) {
      console.error("Error creating request:", error);
      res.status(400).json({ message: error.message || "Failed to create request" });
    }
  });

  app.put("/api/requests/:id/status", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "hr") {
        return res.status(403).json({ message: "Access denied" });
      }

      const { status, rejectedReason } = req.body;
      const updatedRequest = await storage.updateRequestStatus(
        req.params.id,
        status,
        req.user.claims.sub,
        rejectedReason
      );
      
      res.json(updatedRequest);
    } catch (error: any) {
      console.error("Error updating request:", error);
      res.status(400).json({ message: error.message || "Failed to update request" });
    }
  });

  // Payroll routes
  app.get("/api/payroll", isAuthenticated, async (req: any, res) => {
    try {
      const employee = await storage.getEmployee(req.user.claims.sub);
      if (!employee) {
        return res.status(404).json({ message: "Employee profile not found" });
      }

      const { month, year } = req.query;
      const payrollRecords = await storage.getPayrollByEmployee(
        employee.id,
        month ? parseInt(month as string) : undefined,
        year ? parseInt(year as string) : undefined
      );
      
      res.json(payrollRecords);
    } catch (error) {
      console.error("Error fetching payroll:", error);
      res.status(500).json({ message: "Failed to fetch payroll" });
    }
  });

  app.post("/api/payroll", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "hr") {
        return res.status(403).json({ message: "Access denied" });
      }

      const payrollData = insertPayrollSchema.parse(req.body);
      const payroll = await storage.createPayroll(payrollData);
      res.status(201).json(payroll);
    } catch (error: any) {
      console.error("Error creating payroll:", error);
      res.status(400).json({ message: error.message || "Failed to create payroll" });
    }
  });

  // Statistics for HR dashboard
  app.get("/api/stats", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "hr") {
        return res.status(403).json({ message: "Access denied" });
      }

      const stats = await storage.getEmployeeStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', (await import('express')).static('uploads'));

  const httpServer = createServer(app);
  return httpServer;
}
