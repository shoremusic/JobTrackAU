import {
  User, InsertUser, Job, InsertJob, Tag, InsertTag, 
  JobTag, InsertJobTag, CV, InsertCV, Contact, InsertContact,
  Event, InsertEvent, AIContent, InsertAIContent, JobWithTags,
  InterviewSession, InsertInterviewSession, InterviewQuestion, InsertInterviewQuestion,
  QuestionTemplate, InsertQuestionTemplate, InterviewSessionWithQuestions,
  users, jobs, tags, jobTags, cvs, contacts, events, aiContent,
  interviewSessions, interviewQuestions, questionTemplates
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, gte, count, sql } from "drizzle-orm";

// Define the storage interface
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Job methods
  getJobs(): Promise<Job[]>;
  getJobsWithTags(): Promise<JobWithTags[]>;
  getJob(id: number): Promise<Job | undefined>;
  getJobWithTags(id: number): Promise<JobWithTags | undefined>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: number, job: Partial<InsertJob>): Promise<Job | undefined>;
  deleteJob(id: number): Promise<boolean>;
  getJobsByStatus(status: string): Promise<Job[]>;
  getJobsByStatusWithTags(status: string): Promise<JobWithTags[]>;
  getRecentJobs(limit: number): Promise<JobWithTags[]>;

  // Tag methods
  getTags(): Promise<Tag[]>;
  getTag(id: number): Promise<Tag | undefined>;
  getTagByName(name: string): Promise<Tag | undefined>;
  createTag(tag: InsertTag): Promise<Tag>;
  getJobTags(jobId: number): Promise<Tag[]>;
  addTagToJob(jobId: number, tagId: number): Promise<void>;
  removeTagFromJob(jobId: number, tagId: number): Promise<void>;

  // CV methods
  getCVs(): Promise<CV[]>;
  getCV(id: number): Promise<CV | undefined>;
  createCV(cv: InsertCV): Promise<CV>;
  updateCV(id: number, cv: Partial<InsertCV>): Promise<CV | undefined>;
  deleteCV(id: number): Promise<boolean>;

  // Contact methods
  getContacts(): Promise<Contact[]>;
  getContact(id: number): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: number, contact: Partial<InsertContact>): Promise<Contact | undefined>;
  deleteContact(id: number): Promise<boolean>;

  // Event methods
  getEvents(): Promise<Event[]>;
  getEventsForJob(jobId: number): Promise<Event[]>;
  getUpcomingEvents(limit: number): Promise<Event[]>;
  getEvent(id: number): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: number): Promise<boolean>;

  // AI Content methods
  getAIContent(jobId: number, type: string): Promise<AIContent | undefined>;
  createAIContent(content: InsertAIContent): Promise<AIContent>;
  updateAIContent(id: number, content: Partial<InsertAIContent>): Promise<AIContent | undefined>;

  // Analytics methods
  getJobCountsByStatus(): Promise<{status: string, count: number}[]>;
  getApplicationsOverTime(days: number): Promise<{date: string, count: number}[]>;
  getTagDistribution(): Promise<{tag: string, count: number}[]>;
  getApplicationSourceDistribution(): Promise<{source: string, count: number}[]>;
  getAverageTimeInStatus(): Promise<{status: string, avgDays: number}[]>;

  // Interview Preparation methods
  getInterviewSessions(): Promise<InterviewSession[]>;
  getInterviewSession(id: number): Promise<InterviewSession | undefined>;
  getInterviewSessionWithQuestions(id: number): Promise<InterviewSessionWithQuestions | undefined>;
  getInterviewSessionsForJob(jobId: number): Promise<InterviewSession[]>;
  createInterviewSession(session: InsertInterviewSession): Promise<InterviewSession>;
  updateInterviewSession(id: number, session: Partial<InsertInterviewSession>): Promise<InterviewSession | undefined>;
  deleteInterviewSession(id: number): Promise<boolean>;

  // Interview Question methods
  getInterviewQuestion(id: number): Promise<InterviewQuestion | undefined>;
  getQuestionsForSession(sessionId: number): Promise<InterviewQuestion[]>;
  createInterviewQuestion(question: InsertInterviewQuestion): Promise<InterviewQuestion>;
  updateInterviewQuestion(id: number, question: Partial<InsertInterviewQuestion>): Promise<InterviewQuestion | undefined>;
  deleteInterviewQuestion(id: number): Promise<boolean>;

  // Question Template methods
  getQuestionTemplates(): Promise<QuestionTemplate[]>;
  getQuestionTemplatesByCategory(category: string): Promise<QuestionTemplate[]>;
  getQuestionTemplate(id: number): Promise<QuestionTemplate | undefined>;
  createQuestionTemplate(template: InsertQuestionTemplate): Promise<QuestionTemplate>;
  updateQuestionTemplate(id: number, template: Partial<InsertQuestionTemplate>): Promise<QuestionTemplate | undefined>;
  deleteQuestionTemplate(id: number): Promise<boolean>;
  getRandomQuestionsByCategory(category: string, difficulty: string, limit: number): Promise<QuestionTemplate[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private jobs: Map<number, Job>;
  private tags: Map<number, Tag>;
  private jobTags: Map<number, JobTag>;
  private cvs: Map<number, CV>;
  private contacts: Map<number, Contact>;
  private events: Map<number, Event>;
  private aiContents: Map<number, AIContent>;
  
  private userCurrentId: number;
  private jobCurrentId: number;
  private tagCurrentId: number;
  private jobTagCurrentId: number;
  private cvCurrentId: number;
  private contactCurrentId: number;
  private eventCurrentId: number;
  private aiContentCurrentId: number;

  constructor() {
    this.users = new Map();
    this.jobs = new Map();
    this.tags = new Map();
    this.jobTags = new Map();
    this.cvs = new Map();
    this.contacts = new Map();
    this.events = new Map();
    this.aiContents = new Map();
    
    this.userCurrentId = 1;
    this.jobCurrentId = 1;
    this.tagCurrentId = 1;
    this.jobTagCurrentId = 1;
    this.cvCurrentId = 1;
    this.contactCurrentId = 1;
    this.eventCurrentId = 1;
    this.aiContentCurrentId = 1;

    // Seed some initial tags
    const initialTags = [
      "React", "JavaScript", "TypeScript", "Node.js", "Vue", "Angular", 
      "Python", "Java", "C#", "Remote", "Hybrid", "On-site", "Full-time", 
      "Part-time", "Contract", "Senior", "Mid-level", "Junior"
    ];
    
    initialTags.forEach(tagName => {
      this.createTag({ name: tagName });
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userCurrentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Job methods
  async getJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values());
  }

  async getJobsWithTags(): Promise<JobWithTags[]> {
    const jobs = await this.getJobs();
    const jobsWithTags: JobWithTags[] = [];
    
    for (const job of jobs) {
      const tags = await this.getJobTags(job.id);
      jobsWithTags.push({ ...job, tags });
    }
    
    return jobsWithTags;
  }

  async getJob(id: number): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getJobWithTags(id: number): Promise<JobWithTags | undefined> {
    const job = await this.getJob(id);
    if (!job) return undefined;
    
    const tags = await this.getJobTags(id);
    return { ...job, tags };
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = this.jobCurrentId++;
    const job: Job = { ...insertJob, id };
    this.jobs.set(id, job);
    return job;
  }

  async updateJob(id: number, updateData: Partial<InsertJob>): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    
    const updatedJob = { ...job, ...updateData };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }

  async deleteJob(id: number): Promise<boolean> {
    return this.jobs.delete(id);
  }

  async getJobsByStatus(status: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(job => job.status === status);
  }

  async getJobsByStatusWithTags(status: string): Promise<JobWithTags[]> {
    const jobs = await this.getJobsByStatus(status);
    const jobsWithTags: JobWithTags[] = [];
    
    for (const job of jobs) {
      const tags = await this.getJobTags(job.id);
      jobsWithTags.push({ ...job, tags });
    }
    
    return jobsWithTags;
  }

  async getRecentJobs(limit: number): Promise<JobWithTags[]> {
    const jobs = Array.from(this.jobs.values())
      .sort((a, b) => {
        // Sort by most recently updated
        const dateA = a.dateApplied ? new Date(a.dateApplied) : new Date(a.dateFound);
        const dateB = b.dateApplied ? new Date(b.dateApplied) : new Date(b.dateFound);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, limit);
    
    const jobsWithTags: JobWithTags[] = [];
    
    for (const job of jobs) {
      const tags = await this.getJobTags(job.id);
      jobsWithTags.push({ ...job, tags });
    }
    
    return jobsWithTags;
  }

  // Tag methods
  async getTags(): Promise<Tag[]> {
    return Array.from(this.tags.values());
  }

  async getTag(id: number): Promise<Tag | undefined> {
    return this.tags.get(id);
  }

  async getTagByName(name: string): Promise<Tag | undefined> {
    return Array.from(this.tags.values()).find(tag => tag.name.toLowerCase() === name.toLowerCase());
  }

  async createTag(insertTag: InsertTag): Promise<Tag> {
    // Check if tag already exists
    const existingTag = await this.getTagByName(insertTag.name);
    if (existingTag) {
      return existingTag;
    }
    
    const id = this.tagCurrentId++;
    const tag: Tag = { ...insertTag, id };
    this.tags.set(id, tag);
    return tag;
  }

  async getJobTags(jobId: number): Promise<Tag[]> {
    const jobTagRelations = Array.from(this.jobTags.values())
      .filter(jobTag => jobTag.jobId === jobId);
    
    const tagIds = jobTagRelations.map(jobTag => jobTag.tagId);
    return (await this.getTags()).filter(tag => tagIds.includes(tag.id));
  }

  async addTagToJob(jobId: number, tagId: number): Promise<void> {
    // Check if this relationship already exists
    const exists = Array.from(this.jobTags.values())
      .some(jobTag => jobTag.jobId === jobId && jobTag.tagId === tagId);
    
    if (!exists) {
      const id = this.jobTagCurrentId++;
      const jobTag: JobTag = { id, jobId, tagId };
      this.jobTags.set(id, jobTag);
    }
  }

  async removeTagFromJob(jobId: number, tagId: number): Promise<void> {
    const jobTagToRemove = Array.from(this.jobTags.values())
      .find(jobTag => jobTag.jobId === jobId && jobTag.tagId === tagId);
    
    if (jobTagToRemove) {
      this.jobTags.delete(jobTagToRemove.id);
    }
  }

  // CV methods
  async getCVs(): Promise<CV[]> {
    return Array.from(this.cvs.values());
  }

  async getCV(id: number): Promise<CV | undefined> {
    return this.cvs.get(id);
  }

  async createCV(insertCV: InsertCV): Promise<CV> {
    const id = this.cvCurrentId++;
    const cv: CV = { 
      ...insertCV, 
      id, 
      uploadDate: new Date().toISOString(),
      userId: 1 // Default user ID
    };
    this.cvs.set(id, cv);
    return cv;
  }

  async updateCV(id: number, updateData: Partial<InsertCV>): Promise<CV | undefined> {
    const cv = this.cvs.get(id);
    if (!cv) return undefined;
    
    const updatedCV = { ...cv, ...updateData };
    this.cvs.set(id, updatedCV);
    return updatedCV;
  }

  async deleteCV(id: number): Promise<boolean> {
    return this.cvs.delete(id);
  }

  // Contact methods
  async getContacts(): Promise<Contact[]> {
    return Array.from(this.contacts.values());
  }

  async getContact(id: number): Promise<Contact | undefined> {
    return this.contacts.get(id);
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const id = this.contactCurrentId++;
    const contact: Contact = { 
      ...insertContact, 
      id,
      userId: 1 // Default user ID
    };
    this.contacts.set(id, contact);
    return contact;
  }

  async updateContact(id: number, updateData: Partial<InsertContact>): Promise<Contact | undefined> {
    const contact = this.contacts.get(id);
    if (!contact) return undefined;
    
    const updatedContact = { ...contact, ...updateData };
    this.contacts.set(id, updatedContact);
    return updatedContact;
  }

  async deleteContact(id: number): Promise<boolean> {
    return this.contacts.delete(id);
  }

  // Event methods
  async getEvents(): Promise<Event[]> {
    return Array.from(this.events.values());
  }

  async getEventsForJob(jobId: number): Promise<Event[]> {
    return Array.from(this.events.values())
      .filter(event => event.jobId === jobId);
  }

  async getUpcomingEvents(limit: number): Promise<Event[]> {
    const now = new Date();
    return Array.from(this.events.values())
      .filter(event => new Date(event.date) >= now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, limit);
  }

  async getEvent(id: number): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = this.eventCurrentId++;
    const event: Event = { 
      ...insertEvent, 
      id,
      userId: 1 // Default user ID
    };
    this.events.set(id, event);
    return event;
  }

  async updateEvent(id: number, updateData: Partial<InsertEvent>): Promise<Event | undefined> {
    const event = this.events.get(id);
    if (!event) return undefined;
    
    const updatedEvent = { ...event, ...updateData };
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }

  async deleteEvent(id: number): Promise<boolean> {
    return this.events.delete(id);
  }

  // AI Content methods
  async getAIContent(jobId: number, type: string): Promise<AIContent | undefined> {
    return Array.from(this.aiContents.values())
      .find(content => content.jobId === jobId && content.type === type);
  }

  async createAIContent(insertAIContent: InsertAIContent): Promise<AIContent> {
    const id = this.aiContentCurrentId++;
    const aiContent: AIContent = { 
      ...insertAIContent, 
      id,
      createdAt: new Date().toISOString(),
      userId: 1 // Default user ID
    };
    this.aiContents.set(id, aiContent);
    return aiContent;
  }

  async updateAIContent(id: number, updateData: Partial<InsertAIContent>): Promise<AIContent | undefined> {
    const aiContent = this.aiContents.get(id);
    if (!aiContent) return undefined;
    
    const updatedAIContent = { ...aiContent, ...updateData };
    this.aiContents.set(id, updatedAIContent);
    return updatedAIContent;
  }

  // Analytics methods
  async getJobCountsByStatus(): Promise<{status: string, count: number}[]> {
    const jobs = await this.getJobs();
    const statusCounts: Record<string, number> = {};
    
    jobs.forEach(job => {
      statusCounts[job.status] = (statusCounts[job.status] || 0) + 1;
    });
    
    return Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
  }

  async getApplicationsOverTime(days: number): Promise<{date: string, count: number}[]> {
    const jobs = await this.getJobs();
    const dateMap: Record<string, number> = {};
    const today = new Date();
    
    // Initialize dates
    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      dateMap[dateString] = 0;
    }
    
    // Count applications per day
    jobs.forEach(job => {
      if (job.dateApplied) {
        const dateString = new Date(job.dateApplied).toISOString().split('T')[0];
        if (dateMap[dateString] !== undefined) {
          dateMap[dateString] += 1;
        }
      }
    });
    
    return Object.entries(dateMap)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getTagDistribution(): Promise<{tag: string, count: number}[]> {
    const jobsWithTags = await this.getJobsWithTags();
    const tagCounts: Record<string, number> = {};
    
    jobsWithTags.forEach(job => {
      job.tags.forEach(tag => {
        tagCounts[tag.name] = (tagCounts[tag.name] || 0) + 1;
      });
    });
    
    return Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  }

  async getApplicationSourceDistribution(): Promise<{source: string, count: number}[]> {
    const jobs = await this.getJobs();
    const sourceCounts: Record<string, number> = {};
    
    jobs.forEach(job => {
      if (job.jobSource) {
        sourceCounts[job.jobSource] = (sourceCounts[job.jobSource] || 0) + 1;
      }
    });
    
    return Object.entries(sourceCounts)
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count);
  }

  async getAverageTimeInStatus(): Promise<{status: string, avgDays: number}[]> {
    // This is a simplification since we don't track status history in this storage
    // In a real app, we would need to track when statuses change
    const jobs = await this.getJobs();
    const statusGroups: Record<string, number[]> = {};
    const today = new Date();
    
    jobs.forEach(job => {
      if (job.dateApplied) {
        const daysInStatus = Math.floor((today.getTime() - new Date(job.dateApplied).getTime()) / (1000 * 60 * 60 * 24));
        if (!statusGroups[job.status]) {
          statusGroups[job.status] = [];
        }
        statusGroups[job.status].push(daysInStatus);
      }
    });
    
    return Object.entries(statusGroups).map(([status, days]) => {
      const avgDays = days.reduce((sum, days) => sum + days, 0) / days.length;
      return { status, avgDays };
    });
  }
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getJobs(): Promise<Job[]> {
    return await db.select().from(jobs);
  }

  async getJobsWithTags(): Promise<JobWithTags[]> {
    const jobsData = await db.select().from(jobs);
    const result: JobWithTags[] = [];
    
    for (const job of jobsData) {
      const jobTagsData = await db
        .select({ tag: tags })
        .from(jobTags)
        .innerJoin(tags, eq(jobTags.tagId, tags.id))
        .where(eq(jobTags.jobId, job.id));
      
      result.push({
        ...job,
        tags: jobTagsData.map(jt => jt.tag)
      });
    }
    
    return result;
  }

  async getJob(id: number): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job || undefined;
  }

  async getJobWithTags(id: number): Promise<JobWithTags | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    if (!job) return undefined;
    
    const jobTagsData = await db
      .select({ tag: tags })
      .from(jobTags)
      .innerJoin(tags, eq(jobTags.tagId, tags.id))
      .where(eq(jobTags.jobId, job.id));
    
    return {
      ...job,
      tags: jobTagsData.map(jt => jt.tag)
    };
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const [job] = await db.insert(jobs).values(insertJob).returning();
    return job;
  }

  async updateJob(id: number, updateData: Partial<InsertJob>): Promise<Job | undefined> {
    const [job] = await db.update(jobs).set(updateData).where(eq(jobs.id, id)).returning();
    return job || undefined;
  }

  async deleteJob(id: number): Promise<boolean> {
    // First delete related job tags
    await db.delete(jobTags).where(eq(jobTags.jobId, id));
    // Then delete the job
    const result = await db.delete(jobs).where(eq(jobs.id, id));
    return result.rowCount > 0;
  }

  async getJobsByStatus(status: string): Promise<Job[]> {
    return await db.select().from(jobs).where(eq(jobs.status, status));
  }

  async getJobsByStatusWithTags(status: string): Promise<JobWithTags[]> {
    const jobsData = await db.select().from(jobs).where(eq(jobs.status, status));
    const result: JobWithTags[] = [];
    
    for (const job of jobsData) {
      const jobTagsData = await db
        .select({ tag: tags })
        .from(jobTags)
        .innerJoin(tags, eq(jobTags.tagId, tags.id))
        .where(eq(jobTags.jobId, job.id));
      
      result.push({
        ...job,
        tags: jobTagsData.map(jt => jt.tag)
      });
    }
    
    return result;
  }

  async getRecentJobs(limit: number): Promise<JobWithTags[]> {
    const jobsData = await db.select().from(jobs).limit(limit);
    const result: JobWithTags[] = [];
    
    for (const job of jobsData) {
      const jobTagsData = await db
        .select({ tag: tags })
        .from(jobTags)
        .innerJoin(tags, eq(jobTags.tagId, tags.id))
        .where(eq(jobTags.jobId, job.id));
      
      result.push({
        ...job,
        tags: jobTagsData.map(jt => jt.tag)
      });
    }
    
    return result;
  }

  async getTags(): Promise<Tag[]> {
    return await db.select().from(tags);
  }

  async getTag(id: number): Promise<Tag | undefined> {
    const [tag] = await db.select().from(tags).where(eq(tags.id, id));
    return tag || undefined;
  }

  async getTagByName(name: string): Promise<Tag | undefined> {
    const [tag] = await db.select().from(tags).where(eq(tags.name, name));
    return tag || undefined;
  }

  async createTag(insertTag: InsertTag): Promise<Tag> {
    const [tag] = await db.insert(tags).values(insertTag).returning();
    return tag;
  }

  async getJobTags(jobId: number): Promise<Tag[]> {
    const jobTagsData = await db
      .select({ tag: tags })
      .from(jobTags)
      .innerJoin(tags, eq(jobTags.tagId, tags.id))
      .where(eq(jobTags.jobId, jobId));
    
    return jobTagsData.map(jt => jt.tag);
  }

  async addTagToJob(jobId: number, tagId: number): Promise<void> {
    await db.insert(jobTags).values({ jobId, tagId });
  }

  async removeTagFromJob(jobId: number, tagId: number): Promise<void> {
    await db.delete(jobTags).where(and(eq(jobTags.jobId, jobId), eq(jobTags.tagId, tagId)));
  }

  async getCVs(): Promise<CV[]> {
    return await db.select().from(cvs);
  }

  async getCV(id: number): Promise<CV | undefined> {
    const [cv] = await db.select().from(cvs).where(eq(cvs.id, id));
    return cv || undefined;
  }

  async createCV(insertCV: InsertCV): Promise<CV> {
    const [cv] = await db.insert(cvs).values(insertCV).returning();
    return cv;
  }

  async updateCV(id: number, updateData: Partial<InsertCV>): Promise<CV | undefined> {
    const [cv] = await db.update(cvs).set(updateData).where(eq(cvs.id, id)).returning();
    return cv || undefined;
  }

  async deleteCV(id: number): Promise<boolean> {
    const result = await db.delete(cvs).where(eq(cvs.id, id));
    return result.rowCount > 0;
  }

  async getContacts(): Promise<Contact[]> {
    return await db.select().from(contacts);
  }

  async getContact(id: number): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    return contact || undefined;
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const [contact] = await db.insert(contacts).values(insertContact).returning();
    return contact;
  }

  async updateContact(id: number, updateData: Partial<InsertContact>): Promise<Contact | undefined> {
    const [contact] = await db.update(contacts).set(updateData).where(eq(contacts.id, id)).returning();
    return contact || undefined;
  }

  async deleteContact(id: number): Promise<boolean> {
    const result = await db.delete(contacts).where(eq(contacts.id, id));
    return result.rowCount > 0;
  }

  async getEvents(): Promise<Event[]> {
    return await db.select().from(events);
  }

  async getEventsForJob(jobId: number): Promise<Event[]> {
    return await db.select().from(events).where(eq(events.jobId, jobId));
  }

  async getUpcomingEvents(limit: number): Promise<Event[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return await db
      .select()
      .from(events)
      .where(gte(events.date, today.toISOString()))
      .orderBy(events.date)
      .limit(limit);
  }

  async getEvent(id: number): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event || undefined;
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    return event;
  }

  async updateEvent(id: number, updateData: Partial<InsertEvent>): Promise<Event | undefined> {
    const [event] = await db.update(events).set(updateData).where(eq(events.id, id)).returning();
    return event || undefined;
  }

  async deleteEvent(id: number): Promise<boolean> {
    const result = await db.delete(events).where(eq(events.id, id));
    return result.rowCount > 0;
  }

  async getAIContent(jobId: number, type: string): Promise<AIContent | undefined> {
    const [content] = await db
      .select()
      .from(aiContent)
      .where(and(eq(aiContent.jobId, jobId), eq(aiContent.type, type)));
    return content || undefined;
  }

  async createAIContent(insertAIContent: InsertAIContent): Promise<AIContent> {
    const [content] = await db.insert(aiContent).values(insertAIContent).returning();
    return content;
  }

  async updateAIContent(id: number, updateData: Partial<InsertAIContent>): Promise<AIContent | undefined> {
    const [content] = await db.update(aiContent).set(updateData).where(eq(aiContent.id, id)).returning();
    return content || undefined;
  }

  async getJobCountsByStatus(): Promise<{status: string, count: number}[]> {
    const allJobs = await db.select().from(jobs);
    const statusCounts: Record<string, number> = {};
    
    allJobs.forEach(job => {
      statusCounts[job.status] = (statusCounts[job.status] || 0) + 1;
    });
    
    return Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
  }

  async getApplicationsOverTime(days: number): Promise<{date: string, count: number}[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const appliedJobs = await db
      .select()
      .from(jobs)
      .where(eq(jobs.status, 'applied'));
    
    const dateCounts: Record<string, number> = {};
    
    appliedJobs.forEach(job => {
      if (job.dateApplied) {
        const date = new Date(job.dateApplied).toISOString().split('T')[0];
        if (new Date(job.dateApplied) >= startDate) {
          dateCounts[date] = (dateCounts[date] || 0) + 1;
        }
      }
    });
    
    return Object.entries(dateCounts).map(([date, count]) => ({ date, count }));
  }

  async getTagDistribution(): Promise<{tag: string, count: number}[]> {
    const allTags = await db.select().from(tags);
    const allJobTags = await db.select().from(jobTags);
    
    const tagCounts: Record<string, number> = {};
    
    allTags.forEach(tag => {
      const count = allJobTags.filter(jt => jt.tagId === tag.id).length;
      tagCounts[tag.name] = count;
    });
    
    return Object.entries(tagCounts).map(([tag, count]) => ({ tag, count }));
  }

  async getApplicationSourceDistribution(): Promise<{source: string, count: number}[]> {
    const allJobs = await db.select().from(jobs);
    const sourceCounts: Record<string, number> = {};
    
    allJobs.forEach(job => {
      const source = job.source || 'Unknown';
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });
    
    return Object.entries(sourceCounts).map(([source, count]) => ({ source, count }));
  }

  async getAverageTimeInStatus(): Promise<{status: string, avgDays: number}[]> {
    // This is a complex query that would require tracking status changes
    // For now, return empty array - can be implemented later with audit log
    return [];
  }

  // Interview Preparation methods
  async getInterviewSessions(): Promise<InterviewSession[]> {
    return await db.select().from(interviewSessions);
  }

  async getInterviewSession(id: number): Promise<InterviewSession | undefined> {
    const [session] = await db.select().from(interviewSessions).where(eq(interviewSessions.id, id));
    return session || undefined;
  }

  async getInterviewSessionWithQuestions(id: number): Promise<InterviewSessionWithQuestions | undefined> {
    const [session] = await db.select().from(interviewSessions).where(eq(interviewSessions.id, id));
    if (!session) return undefined;

    const questions = await db.select().from(interviewQuestions).where(eq(interviewQuestions.sessionId, id));
    
    return {
      ...session,
      questions
    };
  }

  async getInterviewSessionsForJob(jobId: number): Promise<InterviewSession[]> {
    return await db.select().from(interviewSessions).where(eq(interviewSessions.jobId, jobId));
  }

  async createInterviewSession(insertSession: InsertInterviewSession): Promise<InterviewSession> {
    const [session] = await db.insert(interviewSessions).values(insertSession).returning();
    return session;
  }

  async updateInterviewSession(id: number, updateData: Partial<InsertInterviewSession>): Promise<InterviewSession | undefined> {
    const [session] = await db.update(interviewSessions).set(updateData).where(eq(interviewSessions.id, id)).returning();
    return session || undefined;
  }

  async deleteInterviewSession(id: number): Promise<boolean> {
    // First delete related questions
    await db.delete(interviewQuestions).where(eq(interviewQuestions.sessionId, id));
    // Then delete the session
    const result = await db.delete(interviewSessions).where(eq(interviewSessions.id, id));
    return result.rowCount > 0;
  }

  // Interview Question methods
  async getInterviewQuestion(id: number): Promise<InterviewQuestion | undefined> {
    const [question] = await db.select().from(interviewQuestions).where(eq(interviewQuestions.id, id));
    return question || undefined;
  }

  async getQuestionsForSession(sessionId: number): Promise<InterviewQuestion[]> {
    return await db.select().from(interviewQuestions).where(eq(interviewQuestions.sessionId, sessionId));
  }

  async createInterviewQuestion(insertQuestion: InsertInterviewQuestion): Promise<InterviewQuestion> {
    const [question] = await db.insert(interviewQuestions).values(insertQuestion).returning();
    return question;
  }

  async updateInterviewQuestion(id: number, updateData: Partial<InsertInterviewQuestion>): Promise<InterviewQuestion | undefined> {
    const [question] = await db.update(interviewQuestions).set(updateData).where(eq(interviewQuestions.id, id)).returning();
    return question || undefined;
  }

  async deleteInterviewQuestion(id: number): Promise<boolean> {
    const result = await db.delete(interviewQuestions).where(eq(interviewQuestions.id, id));
    return result.rowCount > 0;
  }

  // Question Template methods
  async getQuestionTemplates(): Promise<QuestionTemplate[]> {
    return await db.select().from(questionTemplates).where(eq(questionTemplates.isActive, true));
  }

  async getQuestionTemplatesByCategory(category: string): Promise<QuestionTemplate[]> {
    return await db.select().from(questionTemplates)
      .where(and(eq(questionTemplates.category, category), eq(questionTemplates.isActive, true)));
  }

  async getQuestionTemplate(id: number): Promise<QuestionTemplate | undefined> {
    const [template] = await db.select().from(questionTemplates).where(eq(questionTemplates.id, id));
    return template || undefined;
  }

  async createQuestionTemplate(insertTemplate: InsertQuestionTemplate): Promise<QuestionTemplate> {
    const [template] = await db.insert(questionTemplates).values(insertTemplate).returning();
    return template;
  }

  async updateQuestionTemplate(id: number, updateData: Partial<InsertQuestionTemplate>): Promise<QuestionTemplate | undefined> {
    const [template] = await db.update(questionTemplates).set(updateData).where(eq(questionTemplates.id, id)).returning();
    return template || undefined;
  }

  async deleteQuestionTemplate(id: number): Promise<boolean> {
    const result = await db.delete(questionTemplates).where(eq(questionTemplates.id, id));
    return result.rowCount > 0;
  }

  async getRandomQuestionsByCategory(category: string, difficulty: string, limit: number): Promise<QuestionTemplate[]> {
    const allQuestions = await db.select().from(questionTemplates)
      .where(and(
        eq(questionTemplates.category, category),
        eq(questionTemplates.difficulty, difficulty),
        eq(questionTemplates.isActive, true)
      ));
    
    // Shuffle and return limited results
    const shuffled = allQuestions.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, limit);
  }
}

export const storage = new DatabaseStorage();
