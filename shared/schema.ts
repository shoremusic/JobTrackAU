import { pgTable, text, serial, integer, boolean, timestamp, date, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Job Applications
export const jobs = pgTable("jobs", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  roleTitle: text("role_title").notNull(),
  salary: text("salary"),
  location: text("location"),
  jobDescription: text("job_description"),
  sourceUrl: text("source_url"),
  dateFound: date("date_found").notNull(),
  dateApplied: date("date_applied"),
  status: text("status").notNull().default("to-apply"),
  jobSource: text("job_source"),
  contactId: integer("contact_id").references(() => contacts.id),
  cvId: integer("cv_id").references(() => cvs.id),
  notes: text("notes"),
  userId: integer("user_id").references(() => users.id),
  companyLogo: text("company_logo"), // URL to company logo
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  userId: true,
});

// Job Tags
export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
});

export const insertTagSchema = createInsertSchema(tags).omit({
  id: true,
});

// Job-Tag relationship (many-to-many)
export const jobTags = pgTable("job_tags", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull().references(() => jobs.id),
  tagId: integer("tag_id").notNull().references(() => tags.id),
});

export const insertJobTagSchema = createInsertSchema(jobTags).omit({
  id: true,
});

// CV Management
export const cvs = pgTable("cvs", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  version: text("version"),
  uploadDate: timestamp("upload_date").notNull(),
  userId: integer("user_id").references(() => users.id),
  content: text("content"), // Full text of CV for AI analysis
});

export const insertCvSchema = createInsertSchema(cvs).omit({
  id: true,
  uploadDate: true,
  userId: true,
});

// Contacts
export const contacts = pgTable("contacts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role"),
  company: text("company"),
  email: text("email"),
  phone: text("phone"),
  linkedinUrl: text("linkedin_url"),
  notes: text("notes"),
  userId: integer("user_id").references(() => users.id),
  companyLogo: text("company_logo"), // URL to company logo
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  userId: true,
});

// Events (interviews, follow-ups)
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  date: timestamp("date").notNull(),
  jobId: integer("job_id").references(() => jobs.id),
  notes: text("notes"),
  type: text("type").notNull(), // "interview", "follow-up", "deadline"
  userId: integer("user_id").references(() => users.id),
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  userId: true,
});

// AI Generated Content
export const aiContent = pgTable("ai_content", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").references(() => jobs.id),
  cvId: integer("cv_id").references(() => cvs.id),
  type: text("type").notNull(), // "summary", "tags", "analysis", "coverLetter"
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  userId: integer("user_id").references(() => users.id),
});

export const insertAiContentSchema = createInsertSchema(aiContent).omit({
  id: true,
  createdAt: true,
  userId: true,
});

// Interview Preparation
export const interviewSessions = pgTable("interview_sessions", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").references(() => jobs.id),
  sessionType: text("session_type").notNull(), // "behavioral", "technical", "case-study", "mixed"
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  status: text("status").notNull().default("active"), // "active", "completed", "paused"
  notes: text("notes"),
  overallRating: integer("overall_rating"), // 1-5 scale
  userId: integer("user_id").references(() => users.id),
});

export const insertInterviewSessionSchema = createInsertSchema(interviewSessions).omit({
  id: true,
  userId: true,
});

export const interviewQuestions = pgTable("interview_questions", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").references(() => interviewSessions.id),
  questionType: text("question_type").notNull(), // "behavioral", "technical", "case-study"
  difficulty: text("difficulty").notNull(), // "easy", "medium", "hard"
  question: text("question").notNull(),
  expectedAnswer: text("expected_answer"),
  userAnswer: text("user_answer"),
  feedback: text("feedback"),
  rating: integer("rating"), // 1-5 scale
  timeSpent: integer("time_spent"), // in seconds
  isCompleted: boolean("is_completed").notNull().default(false),
});

export const insertInterviewQuestionSchema = createInsertSchema(interviewQuestions).omit({
  id: true,
});

// Question templates/bank
export const questionTemplates = pgTable("question_templates", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(), // "behavioral", "technical", "case-study"
  subcategory: text("subcategory"), // e.g., "leadership", "javascript", "product-design"
  difficulty: text("difficulty").notNull(),
  question: text("question").notNull(),
  expectedAnswer: text("expected_answer"),
  tags: text("tags").array(),
  isActive: boolean("is_active").notNull().default(true),
});

export const insertQuestionTemplateSchema = createInsertSchema(questionTemplates).omit({
  id: true,
});

// Export Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;

export type Tag = typeof tags.$inferSelect;
export type InsertTag = z.infer<typeof insertTagSchema>;

export type JobTag = typeof jobTags.$inferSelect;
export type InsertJobTag = z.infer<typeof insertJobTagSchema>;

export type CV = typeof cvs.$inferSelect;
export type InsertCV = z.infer<typeof insertCvSchema>;

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type AIContent = typeof aiContent.$inferSelect;
export type InsertAIContent = z.infer<typeof insertAiContentSchema>;

// Custom Type for UI
export type JobWithTags = Job & { tags: Tag[] };

export type InterviewSession = typeof interviewSessions.$inferSelect;
export type InsertInterviewSession = z.infer<typeof insertInterviewSessionSchema>;

export type InterviewQuestion = typeof interviewQuestions.$inferSelect;
export type InsertInterviewQuestion = z.infer<typeof insertInterviewQuestionSchema>;

export type QuestionTemplate = typeof questionTemplates.$inferSelect;
export type InsertQuestionTemplate = z.infer<typeof insertQuestionTemplateSchema>;

export type InterviewSessionWithQuestions = InterviewSession & { 
  questions: InterviewQuestion[] 
};
