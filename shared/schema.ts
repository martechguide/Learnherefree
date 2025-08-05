import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Whitelisted emails for access control
export const whitelistedEmails = pgTable("whitelisted_emails", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Batches (e.g., "Batch 2025", "Advanced Batch")
export const batches = pgTable("batches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  thumbnailUrl: varchar("thumbnail_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Courses within batches (e.g., "JEE Main", "NEET Preparation")
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull().references(() => batches.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  description: text("description"),
  thumbnailUrl: varchar("thumbnail_url"),
  orderIndex: integer("order_index").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subjects within courses (e.g., "Mathematics", "Physics")
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull().references(() => batches.id, { onDelete: "cascade" }),
  courseId: varchar("course_id").references(() => courses.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  description: text("description"),
  icon: varchar("icon").default("fas fa-book"),
  color: varchar("color").default("blue"),
  orderIndex: integer("order_index").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Videos within subjects
// YouTube videos table (keep existing)
export const videos = pgTable("videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subjectId: varchar("subject_id").references(() => subjects.id, { onDelete: "cascade" }),
  courseId: varchar("course_id").references(() => courses.id, { onDelete: "cascade" }),
  batchId: varchar("batch_id").notNull().references(() => batches.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description"),
  youtubeVideoId: varchar("youtube_video_id").notNull(),
  duration: integer("duration_seconds"),
  orderIndex: integer("order_index").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Multi-platform videos table (new)
export const multiPlatformVideos = pgTable("multi_platform_videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subjectId: varchar("subject_id").references(() => subjects.id, { onDelete: "cascade" }),
  courseId: varchar("course_id").references(() => courses.id, { onDelete: "cascade" }),
  batchId: varchar("batch_id").notNull().references(() => batches.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description"),
  platform: varchar("platform", { length: 50 }).notNull(), // vimeo, facebook, dailymotion, twitch, peertube, rumble
  videoUrl: varchar("video_url").notNull(), // original URL
  videoId: varchar("video_id").notNull(), // extracted video ID for embedding
  thumbnail: varchar("thumbnail"), // thumbnail URL
  duration: integer("duration_seconds"),
  orderIndex: integer("order_index").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User progress tracking
export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  videoId: varchar("video_id").notNull().references(() => videos.id, { onDelete: "cascade" }),
  completed: boolean("completed").default(false),
  watchTimeSeconds: integer("watch_time_seconds").default(0),
  lastWatchedAt: timestamp("last_watched_at").defaultNow(),
});



// Relations
export const batchesRelations = relations(batches, ({ many }) => ({
  courses: many(courses),
  subjects: many(subjects),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  batch: one(batches, {
    fields: [courses.batchId],
    references: [batches.id],
  }),
  subjects: many(subjects),
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  batch: one(batches, {
    fields: [subjects.batchId],
    references: [batches.id],
  }),
  course: one(courses, {
    fields: [subjects.courseId],
    references: [courses.id],
  }),
  videos: many(videos),
  multiPlatformVideos: many(multiPlatformVideos),
}));

export const videosRelations = relations(videos, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [videos.subjectId],
    references: [subjects.id],
  }),
  userProgress: many(userProgress),
}));

export const multiPlatformVideosRelations = relations(multiPlatformVideos, ({ one }) => ({
  subject: one(subjects, {
    fields: [multiPlatformVideos.subjectId],
    references: [subjects.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
  video: one(videos, {
    fields: [userProgress.videoId],
    references: [videos.id],
  }),
}));



// Schemas for validation
export const insertBatchSchema = createInsertSchema(batches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVideoSchema = createInsertSchema(videos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMultiPlatformVideoSchema = createInsertSchema(multiPlatformVideos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWhitelistedEmailSchema = createInsertSchema(whitelistedEmails).omit({
  id: true,
  createdAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
});

// PDF Management System - Hierarchical Structure
export const pdfBatches = pgTable("pdf_batches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const pdfCourses = pgTable("pdf_courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  batchId: varchar("batch_id").references(() => pdfBatches.id, { onDelete: "cascade" }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const pdfSubjects = pgTable("pdf_subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  courseId: varchar("course_id").references(() => pdfCourses.id, { onDelete: "cascade" }),
  batchId: varchar("batch_id").references(() => pdfBatches.id, { onDelete: "cascade" }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const pdfFiles = pgTable("pdf_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  subjectId: varchar("subject_id").references(() => pdfSubjects.id, { onDelete: "cascade" }),
  courseId: varchar("course_id").references(() => pdfCourses.id, { onDelete: "cascade" }),
  batchId: varchar("batch_id").references(() => pdfBatches.id, { onDelete: "cascade" }),
  fileUrl: varchar("file_url").notNull(),
  embedUrl: varchar("embed_url"), // For Google Drive, OneDrive embeds
  platform: varchar("platform").default("upload"), // upload, google_drive, onedrive
  fileSize: integer("file_size"), // in bytes
  pageCount: integer("page_count"),
  thumbnailUrl: varchar("thumbnail_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// PPT Management System - Hierarchical Structure  
export const pptBatches = pgTable("ppt_batches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const pptCourses = pgTable("ppt_courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  batchId: varchar("batch_id").references(() => pptBatches.id, { onDelete: "cascade" }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const pptSubjects = pgTable("ppt_subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  courseId: varchar("course_id").references(() => pptCourses.id, { onDelete: "cascade" }),
  batchId: varchar("batch_id").references(() => pptBatches.id, { onDelete: "cascade" }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const pptFiles = pgTable("ppt_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  subjectId: varchar("subject_id").references(() => pptSubjects.id, { onDelete: "cascade" }),
  courseId: varchar("course_id").references(() => pptCourses.id, { onDelete: "cascade" }),
  batchId: varchar("batch_id").references(() => pptBatches.id, { onDelete: "cascade" }),
  fileUrl: varchar("file_url").notNull(),
  embedUrl: varchar("embed_url"), // For Google Drive, OneDrive embeds
  platform: varchar("platform").default("upload"), // upload, google_drive, onedrive
  fileSize: integer("file_size"), // in bytes
  slideCount: integer("slide_count"),
  thumbnailUrl: varchar("thumbnail_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations for PDF System
export const pdfBatchesRelations = relations(pdfBatches, ({ many }) => ({
  courses: many(pdfCourses),
  subjects: many(pdfSubjects),
  files: many(pdfFiles),
}));

export const pdfCoursesRelations = relations(pdfCourses, ({ one, many }) => ({
  batch: one(pdfBatches, {
    fields: [pdfCourses.batchId],
    references: [pdfBatches.id],
  }),
  subjects: many(pdfSubjects),
  files: many(pdfFiles),
}));

export const pdfSubjectsRelations = relations(pdfSubjects, ({ one, many }) => ({
  batch: one(pdfBatches, {
    fields: [pdfSubjects.batchId],
    references: [pdfBatches.id],
  }),
  course: one(pdfCourses, {
    fields: [pdfSubjects.courseId],
    references: [pdfCourses.id],
  }),
  files: many(pdfFiles),
}));

export const pdfFilesRelations = relations(pdfFiles, ({ one }) => ({
  batch: one(pdfBatches, {
    fields: [pdfFiles.batchId],
    references: [pdfBatches.id],
  }),
  course: one(pdfCourses, {
    fields: [pdfFiles.courseId],
    references: [pdfCourses.id],
  }),
  subject: one(pdfSubjects, {
    fields: [pdfFiles.subjectId],
    references: [pdfSubjects.id],
  }),
}));

// Relations for PPT System
export const pptBatchesRelations = relations(pptBatches, ({ many }) => ({
  courses: many(pptCourses),
  subjects: many(pptSubjects),
  files: many(pptFiles),
}));

export const pptCoursesRelations = relations(pptCourses, ({ one, many }) => ({
  batch: one(pptBatches, {
    fields: [pptCourses.batchId],
    references: [pptBatches.id],
  }),
  subjects: many(pptSubjects),
  files: many(pptFiles),
}));

export const pptSubjectsRelations = relations(pptSubjects, ({ one, many }) => ({
  batch: one(pptBatches, {
    fields: [pptSubjects.batchId],
    references: [pptBatches.id],
  }),
  course: one(pptCourses, {
    fields: [pptSubjects.courseId],
    references: [pptCourses.id],
  }),
  files: many(pptFiles),
}));

export const pptFilesRelations = relations(pptFiles, ({ one }) => ({
  batch: one(pptBatches, {
    fields: [pptFiles.batchId],
    references: [pptBatches.id],
  }),
  course: one(pptCourses, {
    fields: [pptFiles.courseId],
    references: [pptCourses.id],
  }),
  subject: one(pptSubjects, {
    fields: [pptFiles.subjectId],
    references: [pptSubjects.id],
  }),
}));

// Type exports for PDF system
export type PdfBatch = typeof pdfBatches.$inferSelect;
export type PdfCourse = typeof pdfCourses.$inferSelect;
export type PdfSubject = typeof pdfSubjects.$inferSelect;
export type PdfFile = typeof pdfFiles.$inferSelect;
export type InsertPdfBatch = z.infer<typeof insertPdfBatchSchema>;
export type InsertPdfCourse = z.infer<typeof insertPdfCourseSchema>;
export type InsertPdfSubject = z.infer<typeof insertPdfSubjectSchema>;
export type InsertPdfFile = z.infer<typeof insertPdfFileSchema>;

// Type exports for PPT system
export type PptBatch = typeof pptBatches.$inferSelect;
export type PptCourse = typeof pptCourses.$inferSelect;
export type PptSubject = typeof pptSubjects.$inferSelect;
export type PptFile = typeof pptFiles.$inferSelect;
export type InsertPptBatch = z.infer<typeof insertPptBatchSchema>;
export type InsertPptCourse = z.infer<typeof insertPptCourseSchema>;
export type InsertPptSubject = z.infer<typeof insertPptSubjectSchema>;
export type InsertPptFile = z.infer<typeof insertPptFileSchema>;

// PDF Insert Schemas (moved after table definitions)
export const insertPdfBatchSchema = createInsertSchema(pdfBatches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPdfCourseSchema = createInsertSchema(pdfCourses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPdfSubjectSchema = createInsertSchema(pdfSubjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPdfFileSchema = createInsertSchema(pdfFiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// PPT Insert Schemas (moved after table definitions)
export const insertPptBatchSchema = createInsertSchema(pptBatches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPptCourseSchema = createInsertSchema(pptCourses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPptSubjectSchema = createInsertSchema(pptSubjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPptFileSchema = createInsertSchema(pptFiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Batch = typeof batches.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Subject = typeof subjects.$inferSelect;
export type Video = typeof videos.$inferSelect;
export type MultiPlatformVideo = typeof multiPlatformVideos.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type WhitelistedEmail = typeof whitelistedEmails.$inferSelect;

export type InsertBatch = z.infer<typeof insertBatchSchema>;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type InsertMultiPlatformVideo = z.infer<typeof insertMultiPlatformVideoSchema>;
export type InsertWhitelistedEmail = z.infer<typeof insertWhitelistedEmailSchema>;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
