import {
  users,
  batches,
  courses,
  subjects,
  videos,
  multiPlatformVideos,
  userProgress,
  whitelistedEmails,
  type User,
  type UpsertUser,
  type Batch,
  type Course,
  type Subject,
  type Video,
  type MultiPlatformVideo,
  type UserProgress,
  type WhitelistedEmail,
  type InsertBatch,
  type InsertCourse,
  type InsertSubject,
  type InsertVideo,
  type InsertMultiPlatformVideo,
  type InsertWhitelistedEmail,
  type InsertUserProgress,
  pdfBatches,
  pdfCourses,
  pdfSubjects,
  pdfFiles,
  pptBatches,
  pptCourses,
  pptSubjects,
  pptFiles,
  type PdfBatch,
  type PdfCourse,
  type PdfSubject,
  type PdfFile,
  type PptBatch,
  type PptCourse,
  type PptSubject,
  type PptFile,
  type InsertPdfBatch,
  type InsertPdfCourse,
  type InsertPdfSubject,
  type InsertPdfFile,
  type InsertPptBatch,
  type InsertPptCourse,
  type InsertPptSubject,
  type InsertPptFile,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, isNull, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these are mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Email whitelist operations
  isEmailWhitelisted(email: string): Promise<boolean>;
  getWhitelistedEmails(): Promise<WhitelistedEmail[]>;
  addWhitelistedEmail(email: InsertWhitelistedEmail): Promise<WhitelistedEmail>;
  removeWhitelistedEmail(email: string): Promise<void>;
  
  // Batch operations
  getBatches(): Promise<Batch[]>;
  getBatch(id: string): Promise<Batch | undefined>;
  createBatch(batch: InsertBatch): Promise<Batch>;
  updateBatch(id: string, batch: Partial<InsertBatch>): Promise<Batch>;
  deleteBatch(id: string): Promise<void>;
  
  // Course operations
  getCoursesByBatch(batchId: string): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course>;
  deleteCourse(id: string): Promise<void>;
  
  // Subject operations
  getSubjectsByCourse(courseId: string): Promise<Subject[]>;
  getSubjectsByBatch(batchId: string): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  updateSubject(id: string, subject: Partial<InsertSubject>): Promise<Subject>;
  deleteSubject(id: string): Promise<void>;
  
  // Video operations  
  getVideosBySubject(subjectId: string): Promise<Video[]>;
  getVideo(id: string): Promise<Video | undefined>;
  createVideo(video: InsertVideo): Promise<Video>;
  updateVideo(id: string, video: Partial<InsertVideo>): Promise<Video>;
  deleteVideo(id: string): Promise<void>;
  
  // Multi-platform video operations
  getAllMultiPlatformVideos(): Promise<MultiPlatformVideo[]>;
  getMultiPlatformVideosBySubject(subjectId: string): Promise<MultiPlatformVideo[]>;
  getMultiPlatformVideo(id: string): Promise<MultiPlatformVideo | undefined>;
  createMultiPlatformVideo(video: InsertMultiPlatformVideo): Promise<MultiPlatformVideo>;
  updateMultiPlatformVideo(id: string, video: Partial<InsertMultiPlatformVideo>): Promise<MultiPlatformVideo>;
  deleteMultiPlatformVideo(id: string): Promise<void>;
  
  // User progress operations
  getUserProgress(userId: string, videoId: string): Promise<UserProgress | undefined>;
  updateUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  
  // PDF Management operations
  getPdfBatches(): Promise<PdfBatch[]>;
  getPdfCoursesByBatch(batchId: string): Promise<PdfCourse[]>;
  getPdfSubjectsByCourse(courseId: string): Promise<PdfSubject[]>;
  getPdfFilesBySubject(subjectId: string): Promise<PdfFile[]>;
  createPdfBatch(batch: InsertPdfBatch): Promise<PdfBatch>;
  createPdfCourse(course: InsertPdfCourse): Promise<PdfCourse>;
  createPdfSubject(subject: InsertPdfSubject): Promise<PdfSubject>;
  createPdfFile(file: InsertPdfFile): Promise<PdfFile>;
  
  // PPT Management operations
  getPptBatches(): Promise<PptBatch[]>;
  getPptCoursesByBatch(batchId: string): Promise<PptCourse[]>;
  getPptSubjectsByCourse(courseId: string): Promise<PptSubject[]>;
  getPptFilesBySubject(subjectId: string): Promise<PptFile[]>;
  createPptBatch(batch: InsertPptBatch): Promise<PptBatch>;
  createPptCourse(course: InsertPptCourse): Promise<PptCourse>;
  createPptSubject(subject: InsertPptSubject): Promise<PptSubject>;
  createPptFile(file: InsertPptFile): Promise<PptFile>;
  getUserProgressBySubject(userId: string, subjectId: string): Promise<UserProgress[]>;
  
  // File Management operations - Get all files with folder structure
  getAllPdfFilesWithFolders(): Promise<any[]>;
  getAllPptFilesWithFolders(): Promise<any[]>;
  deletePdfFile(fileId: string): Promise<void>;
  deletePptFile(fileId: string): Promise<void>;

  // PPT file operations by hierarchy level
  getPptFilesByBatchId(batchId: string): Promise<PptFile[]>;
  getPptFilesByCourseId(courseId: string): Promise<PptFile[]>;
  getPptFilesBySubjectId(subjectId: string): Promise<PptFile[]>;
  getPptCourse(id: string): Promise<PptCourse | undefined>;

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

  // Email whitelist operations
  async isEmailWhitelisted(email: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(whitelistedEmails)
      .where(eq(whitelistedEmails.email, email));
    return !!result;
  }

  async getWhitelistedEmails(): Promise<WhitelistedEmail[]> {
    return await db.select().from(whitelistedEmails);
  }

  async addWhitelistedEmail(emailData: InsertWhitelistedEmail): Promise<WhitelistedEmail> {
    const [email] = await db
      .insert(whitelistedEmails)
      .values(emailData)
      .returning();
    return email;
  }

  async removeWhitelistedEmail(email: string): Promise<void> {
    await db.delete(whitelistedEmails).where(eq(whitelistedEmails.email, email));
  }

  // Batch operations
  async getBatches(): Promise<Batch[]> {
    return await db.select().from(batches).where(eq(batches.isActive, true));
  }

  async getBatch(id: string): Promise<Batch | undefined> {
    const [batch] = await db.select().from(batches).where(eq(batches.id, id));
    return batch;
  }

  async createBatch(batchData: InsertBatch): Promise<Batch> {
    const [batch] = await db.insert(batches).values(batchData).returning();
    return batch;
  }

  async updateBatch(id: string, batchData: Partial<InsertBatch>): Promise<Batch> {
    const [batch] = await db
      .update(batches)
      .set({ ...batchData, updatedAt: new Date() })
      .where(eq(batches.id, id))
      .returning();
    return batch;
  }

  async deleteBatch(id: string): Promise<void> {
    await db.update(batches)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(batches.id, id));
  }

  // Course operations
  async getCoursesByBatch(batchId: string): Promise<Course[]> {
    return await db
      .select()
      .from(courses)
      .where(eq(courses.batchId, batchId))
      .orderBy(courses.orderIndex);
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async createCourse(courseData: InsertCourse): Promise<Course> {
    const [course] = await db.insert(courses).values(courseData).returning();
    return course;
  }

  async updateCourse(id: string, courseData: Partial<InsertCourse>): Promise<Course> {
    const [course] = await db
      .update(courses)
      .set({ ...courseData, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return course;
  }

  async deleteCourse(id: string): Promise<void> {
    await db.update(courses)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(courses.id, id));
  }

  // Subject operations
  async getSubjectsByCourse(courseId: string): Promise<(Subject & { videoCount: number })[]> {
    const subjectsWithCount = await db
      .select({
        id: subjects.id,
        name: subjects.name,
        description: subjects.description,
        batchId: subjects.batchId,
        courseId: subjects.courseId,
        orderIndex: subjects.orderIndex,
        icon: subjects.icon,
        color: subjects.color,
        createdAt: subjects.createdAt,
        updatedAt: subjects.updatedAt,
        videoCount: sql<number>`COALESCE(COUNT(${videos.id}), 0)`.as('videoCount')
      })
      .from(subjects)
      .leftJoin(videos, and(eq(videos.subjectId, subjects.id), eq(videos.isActive, true)))
      .where(eq(subjects.courseId, courseId))
      .groupBy(subjects.id)
      .orderBy(subjects.orderIndex);
    
    return subjectsWithCount;
  }
  
  async getSubjectsByBatch(batchId: string): Promise<(Subject & { videoCount: number })[]> {
    const subjectsWithCount = await db
      .select({
        id: subjects.id,
        name: subjects.name,
        description: subjects.description,
        batchId: subjects.batchId,
        courseId: subjects.courseId,
        orderIndex: subjects.orderIndex,
        icon: subjects.icon,
        color: subjects.color,
        createdAt: subjects.createdAt,
        updatedAt: subjects.updatedAt,
        videoCount: sql<number>`COALESCE(COUNT(${videos.id}), 0)`.as('videoCount')
      })
      .from(subjects)
      .leftJoin(videos, and(eq(videos.subjectId, subjects.id), eq(videos.isActive, true)))
      .where(and(eq(subjects.batchId, batchId), isNull(subjects.courseId)))
      .groupBy(subjects.id)
      .orderBy(subjects.orderIndex);
    
    return subjectsWithCount;
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.id, id));
    return subject;
  }

  async createSubject(subjectData: InsertSubject): Promise<Subject> {
    const [subject] = await db.insert(subjects).values(subjectData).returning();
    return subject;
  }

  async updateSubject(id: string, subjectData: Partial<InsertSubject>): Promise<Subject> {
    const [subject] = await db
      .update(subjects)
      .set({ ...subjectData, updatedAt: new Date() })
      .where(eq(subjects.id, id))
      .returning();
    return subject;
  }

  async deleteSubject(id: string): Promise<void> {
    await db.delete(subjects).where(eq(subjects.id, id));
  }

  // Video operations
  async getVideosBySubject(subjectId: string): Promise<Video[]> {
    return await db
      .select()
      .from(videos)
      .where(and(eq(videos.subjectId, subjectId), eq(videos.isActive, true)))
      .orderBy(videos.orderIndex);
  }

  async getVideo(id: string): Promise<Video | undefined> {
    const [video] = await db.select().from(videos).where(eq(videos.id, id));
    return video;
  }

  async createVideo(videoData: InsertVideo): Promise<Video> {
    const [video] = await db.insert(videos).values(videoData).returning();
    return video;
  }

  async updateVideo(id: string, videoData: Partial<InsertVideo>): Promise<Video> {
    const [video] = await db
      .update(videos)
      .set({ ...videoData, updatedAt: new Date() })
      .where(eq(videos.id, id))
      .returning();
    return video;
  }

  async deleteVideo(id: string): Promise<void> {
    await db.update(videos)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(videos.id, id));
  }

  // Multi-platform video operations
  async getAllMultiPlatformVideos(): Promise<MultiPlatformVideo[]> {
    return await db
      .select()
      .from(multiPlatformVideos)
      .where(eq(multiPlatformVideos.isActive, true))
      .orderBy(multiPlatformVideos.createdAt);
  }

  async getMultiPlatformVideosBySubject(subjectId: string): Promise<MultiPlatformVideo[]> {
    return await db
      .select()
      .from(multiPlatformVideos)
      .where(and(eq(multiPlatformVideos.subjectId, subjectId), eq(multiPlatformVideos.isActive, true)))
      .orderBy(multiPlatformVideos.orderIndex);
  }

  async getMultiPlatformVideo(id: string): Promise<MultiPlatformVideo | undefined> {
    const [video] = await db.select().from(multiPlatformVideos).where(eq(multiPlatformVideos.id, id));
    return video;
  }

  async createMultiPlatformVideo(videoData: InsertMultiPlatformVideo): Promise<MultiPlatformVideo> {
    const [video] = await db.insert(multiPlatformVideos).values(videoData).returning();
    return video;
  }

  async updateMultiPlatformVideo(id: string, videoData: Partial<InsertMultiPlatformVideo>): Promise<MultiPlatformVideo> {
    const [video] = await db
      .update(multiPlatformVideos)
      .set({ ...videoData, updatedAt: new Date() })
      .where(eq(multiPlatformVideos.id, id))
      .returning();
    return video;
  }

  async deleteMultiPlatformVideo(id: string): Promise<void> {
    await db.update(multiPlatformVideos)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(multiPlatformVideos.id, id));
  }

  // User progress operations
  async getUserProgress(userId: string, videoId: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.videoId, videoId)));
    return progress;
  }

  async updateUserProgress(progressData: InsertUserProgress): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgress)
      .values(progressData)
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.videoId],
        set: {
          ...progressData,
          lastWatchedAt: new Date(),
        },
      })
      .returning();
    return progress;
  }

  async getUserProgressBySubject(userId: string, subjectId: string): Promise<UserProgress[]> {
    const result = await db
      .select({
        id: userProgress.id,
        userId: userProgress.userId,
        videoId: userProgress.videoId,
        completed: userProgress.completed,
        watchTimeSeconds: userProgress.watchTimeSeconds,
        lastWatchedAt: userProgress.lastWatchedAt,
      })
      .from(userProgress)
      .innerJoin(videos, eq(userProgress.videoId, videos.id))
      .where(and(eq(userProgress.userId, userId), eq(videos.subjectId, subjectId)));
    
    return result;
  }

  // PDF Management operations
  async getPdfBatches(): Promise<PdfBatch[]> {
    return await db.select().from(pdfBatches).where(eq(pdfBatches.isActive, true)).orderBy(desc(pdfBatches.createdAt));
  }

  async getPdfCourse(courseId: string): Promise<PdfCourse | undefined> {
    const [course] = await db.select().from(pdfCourses).where(eq(pdfCourses.id, courseId));
    return course;
  }

  async getPdfCoursesByBatch(batchId: string): Promise<PdfCourse[]> {
    return await db.select().from(pdfCourses).where(and(eq(pdfCourses.batchId, batchId), eq(pdfCourses.isActive, true))).orderBy(desc(pdfCourses.createdAt));
  }

  async getPdfSubjectsByCourse(courseId: string): Promise<PdfSubject[]> {
    return await db.select().from(pdfSubjects).where(and(eq(pdfSubjects.courseId, courseId), eq(pdfSubjects.isActive, true))).orderBy(desc(pdfSubjects.createdAt));
  }

  async getPdfFilesBySubject(subjectId: string): Promise<PdfFile[]> {
    return await db.select().from(pdfFiles).where(and(eq(pdfFiles.subjectId, subjectId), eq(pdfFiles.isActive, true))).orderBy(desc(pdfFiles.createdAt));
  }

  async getPdfFilesByBatch(batchId: string): Promise<PdfFile[]> {
    return await db.select().from(pdfFiles).where(and(
      eq(pdfFiles.batchId, batchId), 
      eq(pdfFiles.isActive, true),
      isNull(pdfFiles.courseId), // Only files directly at category level
      isNull(pdfFiles.subjectId)
    )).orderBy(desc(pdfFiles.createdAt));
  }

  async getPdfFilesByCourse(courseId: string): Promise<PdfFile[]> {
    return await db.select().from(pdfFiles).where(and(
      eq(pdfFiles.courseId, courseId), 
      eq(pdfFiles.isActive, true),
      isNull(pdfFiles.subjectId) // Only files directly at sub-category level
    )).orderBy(desc(pdfFiles.createdAt));
  }

  // PPT Management operations
  async getPptBatches(): Promise<PptBatch[]> {
    return await db.select().from(pptBatches).where(eq(pptBatches.isActive, true)).orderBy(desc(pptBatches.createdAt));
  }

  async getPptCoursesByBatch(batchId: string): Promise<PptCourse[]> {
    return await db.select().from(pptCourses).where(and(eq(pptCourses.batchId, batchId), eq(pptCourses.isActive, true))).orderBy(desc(pptCourses.createdAt));
  }

  async getPptSubjectsByCourse(courseId: string): Promise<PptSubject[]> {
    return await db.select().from(pptSubjects).where(and(eq(pptSubjects.courseId, courseId), eq(pptSubjects.isActive, true))).orderBy(desc(pptSubjects.createdAt));
  }

  async getPptFilesBySubject(subjectId: string): Promise<PptFile[]> {
    return await db.select().from(pptFiles).where(and(eq(pptFiles.subjectId, subjectId), eq(pptFiles.isActive, true))).orderBy(desc(pptFiles.createdAt));
  }

  // PDF Create operations
  async createPdfBatch(batchData: InsertPdfBatch): Promise<PdfBatch> {
    const [batch] = await db.insert(pdfBatches).values(batchData).returning();
    return batch;
  }

  async createPdfCourse(courseData: InsertPdfCourse): Promise<PdfCourse> {
    const [course] = await db.insert(pdfCourses).values(courseData).returning();
    return course;
  }

  async createPdfSubject(subjectData: InsertPdfSubject): Promise<PdfSubject> {
    const [subject] = await db.insert(pdfSubjects).values(subjectData).returning();
    return subject;
  }

  async createPdfFile(fileData: InsertPdfFile): Promise<PdfFile> {
    const [file] = await db.insert(pdfFiles).values(fileData).returning();
    return file;
  }

  // PPT Create operations
  async createPptBatch(batchData: InsertPptBatch): Promise<PptBatch> {
    const [batch] = await db.insert(pptBatches).values(batchData).returning();
    return batch;
  }

  async createPptCourse(courseData: InsertPptCourse): Promise<PptCourse> {
    const [course] = await db.insert(pptCourses).values(courseData).returning();
    return course;
  }

  async createPptSubject(subjectData: InsertPptSubject): Promise<PptSubject> {
    const [subject] = await db.insert(pptSubjects).values(subjectData).returning();
    return subject;
  }

  async createPptFile(fileData: InsertPptFile): Promise<PptFile> {
    const [file] = await db.insert(pptFiles).values(fileData).returning();
    return file;
  }

  // PDF Update operations
  async updatePdfBatch(id: string, batchData: Partial<InsertPdfBatch>): Promise<PdfBatch> {
    const [batch] = await db.update(pdfBatches).set(batchData).where(eq(pdfBatches.id, id)).returning();
    return batch;
  }

  async updatePdfCourse(id: string, courseData: Partial<InsertPdfCourse>): Promise<PdfCourse> {
    const [course] = await db.update(pdfCourses).set(courseData).where(eq(pdfCourses.id, id)).returning();
    return course;
  }

  async updatePdfSubject(id: string, subjectData: Partial<InsertPdfSubject>): Promise<PdfSubject> {
    const [subject] = await db.update(pdfSubjects).set(subjectData).where(eq(pdfSubjects.id, id)).returning();
    return subject;
  }

  async updatePdfFile(id: string, fileData: Partial<InsertPdfFile>): Promise<PdfFile> {
    const [file] = await db.update(pdfFiles).set(fileData).where(eq(pdfFiles.id, id)).returning();
    return file;
  }

  // PDF Delete operations
  async deletePdfBatch(id: string): Promise<void> {
    await db.delete(pdfBatches).where(eq(pdfBatches.id, id));
  }

  async deletePdfCourse(id: string): Promise<void> {
    await db.delete(pdfCourses).where(eq(pdfCourses.id, id));
  }

  async deletePdfSubject(id: string): Promise<void> {
    await db.delete(pdfSubjects).where(eq(pdfSubjects.id, id));
  }

  async getPdfFile(id: string): Promise<typeof pdfFiles.$inferSelect | null> {
    const result = await db.select().from(pdfFiles).where(eq(pdfFiles.id, id)).limit(1);
    return result[0] || null;
  }

  async deletePdfFile(id: string): Promise<void> {
    await db.delete(pdfFiles).where(eq(pdfFiles.id, id));
  }

  // PPT Update operations
  async updatePptBatch(id: string, batchData: Partial<InsertPptBatch>): Promise<PptBatch> {
    const [batch] = await db.update(pptBatches).set(batchData).where(eq(pptBatches.id, id)).returning();
    return batch;
  }

  async updatePptCourse(id: string, courseData: Partial<InsertPptCourse>): Promise<PptCourse> {
    const [course] = await db.update(pptCourses).set(courseData).where(eq(pptCourses.id, id)).returning();
    return course;
  }

  async updatePptSubject(id: string, subjectData: Partial<InsertPptSubject>): Promise<PptSubject> {
    const [subject] = await db.update(pptSubjects).set(subjectData).where(eq(pptSubjects.id, id)).returning();
    return subject;
  }

  async updatePptFile(id: string, fileData: Partial<InsertPptFile>): Promise<PptFile> {
    const [file] = await db.update(pptFiles).set(fileData).where(eq(pptFiles.id, id)).returning();
    return file;
  }

  // PPT Delete operations
  async deletePptBatch(id: string): Promise<void> {
    await db.delete(pptBatches).where(eq(pptBatches.id, id));
  }

  async deletePptCourse(id: string): Promise<void> {
    await db.delete(pptCourses).where(eq(pptCourses.id, id));
  }

  async deletePptSubject(id: string): Promise<void> {
    await db.delete(pptSubjects).where(eq(pptSubjects.id, id));
  }

  // File Preview operations - Get all files with folder structure
  // Alias method for consistency with API expectations
  async getAllPdfFilesWithFolders(): Promise<any[]> {
    return this.getAllPdfFilesWithStructure();
  }

  async getAllPdfFilesWithStructure(): Promise<any[]> {
    const files = await db
      .select({
        id: pdfFiles.id,
        title: pdfFiles.title,
        description: pdfFiles.description,
        platform: pdfFiles.platform,
        embedUrl: pdfFiles.embedUrl,
        fileUrl: pdfFiles.fileUrl,
        pageCount: pdfFiles.pageCount,
        thumbnailUrl: pdfFiles.thumbnailUrl,
        fileSize: pdfFiles.fileSize,
        createdAt: pdfFiles.createdAt,
        batchId: pdfFiles.batchId,
        courseId: pdfFiles.courseId,
        subjectId: pdfFiles.subjectId,
        batchTitle: pdfBatches.title,
        courseTitle: pdfCourses.title,
        subjectTitle: pdfSubjects.title,
      })
      .from(pdfFiles)
      .leftJoin(pdfBatches, eq(pdfFiles.batchId, pdfBatches.id))
      .leftJoin(pdfCourses, eq(pdfFiles.courseId, pdfCourses.id))
      .leftJoin(pdfSubjects, eq(pdfFiles.subjectId, pdfSubjects.id))
      .orderBy(desc(pdfFiles.createdAt));

    return files;
  }

  // Alias method for consistency with API expectations
  async getAllPptFilesWithFolders(): Promise<any[]> {
    return this.getAllPptFilesWithStructure();
  }

  async getAllPptFilesWithStructure(): Promise<any[]> {
    const files = await db
      .select({
        id: pptFiles.id,
        title: pptFiles.title,
        description: pptFiles.description,
        platform: pptFiles.platform,
        embedUrl: pptFiles.embedUrl,
        fileUrl: pptFiles.fileUrl,
        slideCount: pptFiles.slideCount, // Use slideCount for PPT files
        thumbnailUrl: pptFiles.thumbnailUrl,
        fileSize: pptFiles.fileSize,
        createdAt: pptFiles.createdAt,
        batchId: pptFiles.batchId,
        courseId: pptFiles.courseId,
        subjectId: pptFiles.subjectId,
        batchTitle: pptBatches.title,
        courseTitle: pptCourses.title,
        subjectTitle: pptSubjects.title,
      })
      .from(pptFiles)
      .leftJoin(pptBatches, eq(pptFiles.batchId, pptBatches.id))
      .leftJoin(pptCourses, eq(pptFiles.courseId, pptCourses.id))
      .leftJoin(pptSubjects, eq(pptFiles.subjectId, pptSubjects.id))
      .orderBy(desc(pptFiles.createdAt));

    return files;
  }

  async deletePptFile(fileId: string): Promise<void> {
    await db.delete(pptFiles).where(eq(pptFiles.id, fileId));
  }

  async deletePdfFile(fileId: string): Promise<void> {
    await db.delete(pdfFiles).where(eq(pdfFiles.id, fileId));
  }

  // PPT file operations by hierarchy level
  async getPptFilesByBatchId(batchId: string): Promise<PptFile[]> {
    return await db
      .select()
      .from(pptFiles)
      .where(and(eq(pptFiles.batchId, batchId), isNull(pptFiles.courseId), isNull(pptFiles.subjectId)))
      .orderBy(desc(pptFiles.createdAt));
  }

  async getPptFilesByCourseId(courseId: string): Promise<PptFile[]> {
    return await db
      .select()
      .from(pptFiles)
      .where(and(eq(pptFiles.courseId, courseId), isNull(pptFiles.subjectId)))
      .orderBy(desc(pptFiles.createdAt));
  }

  async getPptFilesBySubjectId(subjectId: string): Promise<PptFile[]> {
    return await db
      .select()
      .from(pptFiles)
      .where(eq(pptFiles.subjectId, subjectId))
      .orderBy(desc(pptFiles.createdAt));
  }

  async getPptCourse(id: string): Promise<PptCourse | undefined> {
    const [course] = await db.select().from(pptCourses).where(eq(pptCourses.id, id));
    return course;
  }

}

export const storage = new DatabaseStorage();
