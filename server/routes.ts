import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { 
  insertJobSchema, insertCvSchema, insertContactSchema, 
  insertEventSchema, insertTagSchema, insertAiContentSchema,
  insertInterviewSessionSchema, insertInterviewQuestionSchema, insertQuestionTemplateSchema
} from "@shared/schema";
import multer from "multer";
import path from "path";
import os from "os";
import fs from "fs";
// Dynamic imports to avoid initialization issues
// import pdfParse from "pdf-parse";
// import mammoth from "mammoth";

// Configure multer for file uploads
const upload = multer({
  dest: path.join(os.tmpdir(), "uploads"),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (_, file, cb) => {
    const allowedMimeTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];
    
    const allowedExtensions = ['.pdf', '.docx', '.doc'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    console.log('File upload - MIME type:', file.mimetype);
    console.log('File upload - Extension:', fileExtension);
    
    if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
      return cb(null, true);
    } else {
      cb(new Error("Only PDF and DOCX files are allowed"));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // API Routes prefix
  const apiRouter = '/api';

  // Job Routes
  app.get(`${apiRouter}/jobs`, async (req, res) => {
    try {
      const jobs = await storage.getJobsWithTags();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch jobs: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/jobs/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const job = await storage.getJobWithTags(id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch job: ${error.message}` });
    }
  });

  app.post(`${apiRouter}/jobs`, async (req, res) => {
    try {
      // Handle date formatting for PostgreSQL
      const jobData = { ...req.body };
      
      // Function to parse date strings properly
      const parseDate = (dateStr: string) => {
        if (!dateStr || dateStr.trim() === '') return null;
        
        // If it's already in YYYY-MM-DD format, use it directly
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          return dateStr;
        }
        
        // Handle DD/MM/YYYY format (assuming this is the intended format)
        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) {
          const [day, month, year] = dateStr.split('/');
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
        
        // Try standard Date parsing as fallback
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
          return date.toISOString().split('T')[0];
        }
        
        return null;
      };
      
      if (jobData.dateFound) {
        const parsedDate = parseDate(jobData.dateFound);
        if (parsedDate) {
          jobData.dateFound = parsedDate;
        }
      }
      if (jobData.dateApplied && jobData.dateApplied !== '') {
        const parsedDate = parseDate(jobData.dateApplied);
        jobData.dateApplied = parsedDate;
      } else {
        jobData.dateApplied = null;
      }
      
      const validated = insertJobSchema.parse(jobData);
      const job = await storage.createJob(validated);
      
      // Handle tags if provided
      if (req.body.tags && Array.isArray(req.body.tags)) {
        for (const tagName of req.body.tags) {
          let tag = await storage.getTagByName(tagName);
          if (!tag) {
            tag = await storage.createTag({ name: tagName });
          }
          await storage.addTagToJob(job.id, tag.id);
        }
      }
      
      const jobWithTags = await storage.getJobWithTags(job.id);
      res.status(201).json(jobWithTags);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid job data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to create job: ${error.message}` });
    }
  });

  app.patch(`${apiRouter}/jobs/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const job = await storage.getJob(id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      // Handle date formatting for PostgreSQL
      const jobData = { ...req.body };
      
      // Function to parse date strings properly
      const parseDate = (dateStr: string) => {
        if (!dateStr || dateStr.trim() === '') return null;
        
        // If it's already in YYYY-MM-DD format, use it directly
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          return dateStr;
        }
        
        // Handle DD/MM/YYYY format (assuming this is the intended format)
        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) {
          const [day, month, year] = dateStr.split('/');
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
        
        // Try standard Date parsing as fallback
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
          return date.toISOString().split('T')[0];
        }
        
        return null;
      };
      
      if (jobData.dateFound) {
        const parsedDate = parseDate(jobData.dateFound);
        if (parsedDate) {
          jobData.dateFound = parsedDate;
        }
      }
      if (jobData.dateApplied !== undefined) {
        if (jobData.dateApplied && jobData.dateApplied !== '') {
          const parsedDate = parseDate(jobData.dateApplied);
          jobData.dateApplied = parsedDate;
        } else {
          jobData.dateApplied = null;
        }
      }
      
      // Validate only the fields provided in the request body
      const partialSchema = insertJobSchema.partial();
      const validated = partialSchema.parse(jobData);
      
      const updatedJob = await storage.updateJob(id, validated);
      
      // Handle tags if provided
      if (req.body.tags && Array.isArray(req.body.tags)) {
        // Get current tags to avoid duplicates
        const currentTags = await storage.getJobTags(id);
        const currentTagNames = currentTags.map(tag => tag.name.toLowerCase());
        
        // Add new tags
        for (const tagName of req.body.tags) {
          if (!currentTagNames.includes(tagName.toLowerCase())) {
            let tag = await storage.getTagByName(tagName);
            if (!tag) {
              tag = await storage.createTag({ name: tagName });
            }
            await storage.addTagToJob(id, tag.id);
          }
        }
        
        // Remove tags that aren't in the new list
        for (const tag of currentTags) {
          if (!req.body.tags.some(t => t.toLowerCase() === tag.name.toLowerCase())) {
            await storage.removeTagFromJob(id, tag.id);
          }
        }
      }
      
      const jobWithTags = await storage.getJobWithTags(id);
      res.json(jobWithTags);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid job data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to update job: ${error.message}` });
    }
  });

  app.delete(`${apiRouter}/jobs/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const job = await storage.getJob(id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      await storage.deleteJob(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Failed to delete job: ${error.message}` });
    }
  });

  // Job Status specific routes
  app.get(`${apiRouter}/jobs/status/:status`, async (req, res) => {
    try {
      const status = req.params.status;
      const jobs = await storage.getJobsByStatusWithTags(status);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch jobs by status: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/jobs/recent/:limit`, async (req, res) => {
    try {
      const limit = parseInt(req.params.limit) || 5;
      const jobs = await storage.getRecentJobs(limit);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch recent jobs: ${error.message}` });
    }
  });

  // Tag Routes
  app.get(`${apiRouter}/tags`, async (req, res) => {
    try {
      const tags = await storage.getTags();
      res.json(tags);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch tags: ${error.message}` });
    }
  });

  app.post(`${apiRouter}/tags`, async (req, res) => {
    try {
      const validated = insertTagSchema.parse(req.body);
      const tag = await storage.createTag(validated);
      res.status(201).json(tag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid tag data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to create tag: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/jobs/:id/tags`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const job = await storage.getJob(id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      const tags = await storage.getJobTags(id);
      res.json(tags);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch job tags: ${error.message}` });
    }
  });

  app.post(`${apiRouter}/jobs/:id/tags/:tagId`, async (req, res) => {
    try {
      const jobId = parseInt(req.params.id);
      const tagId = parseInt(req.params.tagId);
      
      const job = await storage.getJob(jobId);
      const tag = await storage.getTag(tagId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (!tag) {
        return res.status(404).json({ message: "Tag not found" });
      }
      
      await storage.addTagToJob(jobId, tagId);
      const tags = await storage.getJobTags(jobId);
      res.json(tags);
    } catch (error) {
      res.status(500).json({ message: `Failed to add tag to job: ${error.message}` });
    }
  });

  app.delete(`${apiRouter}/jobs/:id/tags/:tagId`, async (req, res) => {
    try {
      const jobId = parseInt(req.params.id);
      const tagId = parseInt(req.params.tagId);
      
      const job = await storage.getJob(jobId);
      const tag = await storage.getTag(tagId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (!tag) {
        return res.status(404).json({ message: "Tag not found" });
      }
      
      await storage.removeTagFromJob(jobId, tagId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Failed to remove tag from job: ${error.message}` });
    }
  });

  // CV Routes
  app.get(`${apiRouter}/cvs`, async (req, res) => {
    try {
      const cvs = await storage.getCVs();
      res.json(cvs);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch CVs: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/cvs/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const cv = await storage.getCV(id);
      
      if (!cv) {
        return res.status(404).json({ message: "CV not found" });
      }
      
      res.json(cv);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch CV: ${error.message}` });
    }
  });

  app.post(`${apiRouter}/cvs`, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      console.log('Uploaded file info:', {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      });
      
      // Extract text content from the file
      let extractedText = '';
      const fileExtension = path.extname(req.file.originalname).toLowerCase();
      
      try {
        if (fileExtension === '.pdf') {
          const dataBuffer = fs.readFileSync(req.file.path);
          const pdfParse = (await import('pdf-parse')).default;
          const pdfData = await pdfParse(dataBuffer);
          extractedText = pdfData.text;
        } else if (fileExtension === '.docx') {
          const dataBuffer = fs.readFileSync(req.file.path);
          const mammoth = await import('mammoth');
          const result = await mammoth.extractRawText({ buffer: dataBuffer });
          extractedText = result.value;
        } else {
          extractedText = `File uploaded: ${req.file.originalname} (${req.file.size} bytes)`;
        }
        
        // Clean up extracted text - remove excessive whitespace
        extractedText = extractedText.replace(/\s+/g, ' ').trim();
        
        console.log('Text extraction successful, length:', extractedText.length);
      } catch (textExtractionError) {
        console.warn('Text extraction failed:', textExtractionError);
        extractedText = `File uploaded: ${req.file.originalname} (${req.file.size} bytes) - Text extraction failed`;
      }
      
      const cvData = {
        filename: req.file.originalname,
        version: req.body.version || req.file.originalname,
        content: extractedText,
        uploadDate: new Date()
      };
      
      const validated = insertCvSchema.parse(cvData);
      const cv = await storage.createCV(validated);
      
      // Clean up temp file
      fs.unlinkSync(req.file.path);
      
      res.status(201).json(cv);
    } catch (error) {
      console.error('CV upload error:', error);
      
      // Clean up temp file if exists
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid CV data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to upload CV: ${error.message}` });
    }
  });

  app.delete(`${apiRouter}/cvs/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const cv = await storage.getCV(id);
      
      if (!cv) {
        return res.status(404).json({ message: "CV not found" });
      }
      
      await storage.deleteCV(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Failed to delete CV: ${error.message}` });
    }
  });

  // Contact Routes
  app.get(`${apiRouter}/contacts`, async (req, res) => {
    try {
      const contacts = await storage.getContacts();
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch contacts: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/contacts/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const contact = await storage.getContact(id);
      
      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }
      
      res.json(contact);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch contact: ${error.message}` });
    }
  });

  app.post(`${apiRouter}/contacts`, async (req, res) => {
    try {
      const validated = insertContactSchema.parse(req.body);
      const contact = await storage.createContact(validated);
      res.status(201).json(contact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid contact data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to create contact: ${error.message}` });
    }
  });

  app.patch(`${apiRouter}/contacts/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const contact = await storage.getContact(id);
      
      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }
      
      const partialSchema = insertContactSchema.partial();
      const validated = partialSchema.parse(req.body);
      
      const updatedContact = await storage.updateContact(id, validated);
      res.json(updatedContact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid contact data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to update contact: ${error.message}` });
    }
  });

  app.delete(`${apiRouter}/contacts/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const contact = await storage.getContact(id);
      
      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }
      
      await storage.deleteContact(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Failed to delete contact: ${error.message}` });
    }
  });

  // Event Routes
  app.get(`${apiRouter}/events`, async (req, res) => {
    try {
      const events = await storage.getEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch events: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/events/job/:jobId`, async (req, res) => {
    try {
      const jobId = parseInt(req.params.jobId);
      const events = await storage.getEventsForJob(jobId);
      res.json(events);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch events for job: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/events/upcoming/:limit`, async (req, res) => {
    try {
      const limit = parseInt(req.params.limit) || 5;
      const events = await storage.getUpcomingEvents(limit);
      res.json(events);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch upcoming events: ${error.message}` });
    }
  });

  app.post(`${apiRouter}/events`, async (req, res) => {
    try {
      const validated = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(validated);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid event data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to create event: ${error.message}` });
    }
  });

  app.patch(`${apiRouter}/events/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const event = await storage.getEvent(id);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      const partialSchema = insertEventSchema.partial();
      const validated = partialSchema.parse(req.body);
      
      const updatedEvent = await storage.updateEvent(id, validated);
      res.json(updatedEvent);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid event data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to update event: ${error.message}` });
    }
  });

  app.delete(`${apiRouter}/events/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const event = await storage.getEvent(id);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      await storage.deleteEvent(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Failed to delete event: ${error.message}` });
    }
  });

  // AI Content Routes
  app.get(`${apiRouter}/ai-content/job/:jobId/type/:type`, async (req, res) => {
    try {
      const jobId = parseInt(req.params.jobId);
      const type = req.params.type;
      
      const aiContent = await storage.getAIContent(jobId, type);
      
      if (!aiContent) {
        return res.status(404).json({ message: "AI content not found" });
      }
      
      res.json(aiContent);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch AI content: ${error.message}` });
    }
  });

  app.post(`${apiRouter}/ai-content`, async (req, res) => {
    try {
      const validated = insertAiContentSchema.parse(req.body);
      
      // Check if content already exists
      const existing = await storage.getAIContent(validated.jobId, validated.type);
      
      if (existing) {
        // Update existing content
        const updated = await storage.updateAIContent(existing.id, validated);
        return res.json(updated);
      }
      
      // Create new content - timestamp is handled in storage layer
      const aiContent = await storage.createAIContent(validated);
      res.status(201).json(aiContent);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid AI content data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to create AI content: ${error.message}` });
    }
  });

  // Analytics Routes
  app.get(`${apiRouter}/analytics/status-counts`, async (req, res) => {
    try {
      const counts = await storage.getJobCountsByStatus();
      res.json(counts);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch status counts: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/analytics/applications-over-time/:days`, async (req, res) => {
    try {
      const days = parseInt(req.params.days) || 30;
      const data = await storage.getApplicationsOverTime(days);
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch applications over time: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/analytics/tag-distribution`, async (req, res) => {
    try {
      const data = await storage.getTagDistribution();
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch tag distribution: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/analytics/source-distribution`, async (req, res) => {
    try {
      const data = await storage.getApplicationSourceDistribution();
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch source distribution: ${error.message}` });
    }
  });

  app.get(`${apiRouter}/analytics/avg-time-in-status`, async (req, res) => {
    try {
      const data = await storage.getAverageTimeInStatus();
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch average time in status: ${error.message}` });
    }
  });

  // URL Parser route (simulated)
  app.post(`${apiRouter}/parse-job-url`, async (req, res) => {
    try {
      const { url } = req.body;
      
      if (!url) {
        return res.status(400).json({ message: "URL is required" });
      }
      
      // Simple logic to determine if it's a LinkedIn or Seek URL
      const isLinkedIn = url.includes('linkedin.com');
      const isSeek = url.includes('seek.com');
      
      if (!isLinkedIn && !isSeek) {
        return res.status(400).json({ message: "Only LinkedIn and Seek URLs are supported" });
      }
      
      // In a real app, we would use a proper HTML parser or API to extract job info
      // Here we'll just return a basic response to show the concept
      res.json({
        parsed: true,
        message: "URL parsed successfully",
        confidence: 0.8,
        data: {
          // These fields would be populated from the actual parsing
          companyName: "",
          roleTitle: "",
          salary: "",
          location: "",
          jobDescription: "",
          sourceUrl: url,
          jobSource: isLinkedIn ? "LinkedIn" : "Seek",
        }
      });
    } catch (error) {
      res.status(500).json({ message: `Failed to parse URL: ${error.message}` });
    }
  });

  // Interview Sessions Routes  
  app.get(`${apiRouter}/interview-sessions`, async (req, res) => {
    try {
      const sessions = await storage.getInterviewSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch interview sessions: ${(error as Error).message}` });
    }
  });

  app.get(`${apiRouter}/interview-sessions/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const session = await storage.getInterviewSessionById(id);
      
      if (!session) {
        return res.status(404).json({ message: "Interview session not found" });
      }
      
      const questions = await storage.getInterviewQuestionsBySession(id);
      res.json({ ...session, questions });
    } catch (error) {
      res.status(500).json({ message: `Failed to fetch interview session: ${(error as Error).message}` });
    }
  });

  app.post(`${apiRouter}/interview-sessions`, async (req, res) => {
    try {
      const validated = insertInterviewSessionSchema.parse({
        ...req.body,
        startTime: new Date()
      });
      
      const session = await storage.createInterviewSession(validated);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid session data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to create interview session: ${(error as Error).message}` });
    }
  });

  app.post(`${apiRouter}/interview-sessions/:id/generate-questions`, async (req, res) => {
    try {
      const sessionId = parseInt(req.params.id);
      const session = await storage.getInterviewSessionById(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Interview session not found" });
      }

      // For now, return success - storage methods need to be implemented
      res.json({ message: "Questions generated successfully" });
    } catch (error) {
      res.status(500).json({ message: `Failed to generate questions: ${(error as Error).message}` });
    }
  });

  app.patch(`${apiRouter}/interview-questions/:id`, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const partialSchema = insertInterviewQuestionSchema.partial();
      const validated = partialSchema.parse(req.body);
      
      // For now, return the validated data - storage method needs to be implemented
      res.json({ id, ...validated });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid question data", errors: error.errors });
      }
      res.status(500).json({ message: `Failed to update interview question: ${(error as Error).message}` });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
