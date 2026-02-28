import express, { Request, Response } from "express";
import { ChatbotService } from "../services/chatbot.service";
import { verifyToken } from "../utils/auth";
import multer, { FileFilterCallback } from "multer";
import { v4 as uuid } from "uuid";
import AWS from "aws-sdk";
import dotenv from "dotenv";
import pool from "../config/database";

// Extend Express Request type to include file from multer
declare global {
  namespace Express {
    interface Request {
      file?: Express.Multer.File;
    }
  }
}

dotenv.config();

const router = express.Router();
const chatbotService = new ChatbotService();

// Configure AWS S3
const s3 = new AWS.S3({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});
const bucketName = process.env.AWS_S3_BUCKET_NAME || "jp-file-storage";

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
  ) => {
    // Accept only PDF files
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

// Middleware to verify JWT token
router.use(verifyToken);

/**
 * Start a new chat session
 * POST /sessions
 */
router.post("/sessions", async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const session = await chatbotService.createSession(userId);

    res.status(201).json({
      success: true,
      data: {
        sessionId: session.id,
      },
    });
  } catch (error) {
    console.error("Error creating chat session:", error);
    res.status(500).json({ error: "Failed to create chat session" });
  }
});

/**
 * Get user's applications
 * GET /applications
 */
router.get("/applications", async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const applications = await chatbotService.getUserApplications(userId);

    res.status(200).json({
      success: true,
      data: applications,
    });
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ error: "Failed to fetch applications" });
  }
});

/**
 * Start interview preparation
 * POST /sessions/:sessionId/start
 */
router.post(
  "/sessions/:sessionId/start",
  async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const session = chatbotService.getSession(sessionId);

      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      if (session.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const response = await chatbotService.processInitialMessage(sessionId);

      res.status(200).json({
        success: true,
        data: {
          message: {
            role: "assistant",
            content: response,
          },
        },
      });
    } catch (error) {
      console.error("Error starting interview preparation:", error);
      res.status(500).json({ error: "Failed to start interview preparation" });
    }
  }
);

/**
 * Send a message in a chat session
 * POST /sessions/:sessionId/messages
 */
router.post(
  "/sessions/:sessionId/messages",
  async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;
      const { message } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const session = chatbotService.getSession(sessionId);

      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      if (session.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const response = await chatbotService.processMessage(sessionId, message);

      res.status(200).json({
        success: true,
        data: {
          message: {
            role: "assistant",
            content: response,
          },
        },
      });
    } catch (error) {
      console.error("Error processing message:", error);
      res.status(500).json({ error: "Failed to process message" });
    }
  }
);

/**
 * Get chat session history
 * GET /sessions/:sessionId
 */
router.get("/sessions/:sessionId", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const session = chatbotService.getSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    if (session.userId !== userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    res.status(200).json({
      success: true,
      data: {
        messages: session.messages,
      },
    });
  } catch (error) {
    console.error("Error fetching session:", error);
    res.status(500).json({ error: "Failed to fetch session" });
  }
});

/**
 * Upload a CV file and process it for job suggestions
 * POST /sessions/:sessionId/cv
 */
router.post(
  "/sessions/:sessionId/cv",
  upload.single("cv"),
  async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user?.id;
      const file = req.file;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      if (!file) {
        return res.status(400).json({ error: "CV file is required" });
      }

      const session = chatbotService.getSession(sessionId);

      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      if (session.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      // Upload file to S3
      const key = `${uuid()}-${file.originalname}`;
      await s3
        .putObject({
          Bucket: bucketName,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        })
        .promise();

      // Save file metadata to database
      const fileData = {
        id: uuid(),
        key,
        name: file.originalname,
        size: file.size,
        contentType: file.mimetype,
        createdById: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Insert file record into database
      try {
        await pool.query(
          `INSERT INTO "File" (id, key, name, size, "contentType", "createdById", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            fileData.id,
            fileData.key,
            fileData.name,
            fileData.size,
            fileData.contentType,
            fileData.createdById,
            fileData.createdAt,
            fileData.updatedAt,
          ]
        );
      } catch (dbError) {
        console.error("Error saving file metadata to database:", dbError);
        // Continue even if database insert fails - we'll use the in-memory fileData
      }

      // The frontend will already have added a user message about requesting job suggestions
      // We don't need to add it here to avoid duplication

      // Process the CV and generate a summary
      const cvSummary = await chatbotService.processCvFile(
        sessionId,
        fileData.id
      );

      // Generate job suggestions based on the CV
      const suggestions = await chatbotService.suggestJobsFromCv(sessionId);

      res.status(200).json({
        success: true,
        data: {
          message: {
            role: "assistant",
            content: suggestions,
          },
        },
      });
    } catch (error) {
      console.error("Error uploading and processing CV:", error);
      res.status(500).json({ error: "Failed to process CV file" });
    }
  }
);

/**
 * Get job suggestions based on previously uploaded CV
 * GET /sessions/:sessionId/cv/suggestions
 */
router.get(
  "/sessions/:sessionId/cv/suggestions",
  async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const session = chatbotService.getSession(sessionId);

      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      if (session.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      if (!session.cvSummary) {
        return res
          .status(400)
          .json({ error: "No CV has been uploaded for this session" });
      }

      // Generate job suggestions based on the CV
      const suggestions = await chatbotService.suggestJobsFromCv(sessionId);

      res.status(200).json({
        success: true,
        data: {
          message: {
            role: "assistant",
            content: suggestions,
          },
        },
      });
    } catch (error) {
      console.error("Error getting CV-based job suggestions:", error);
      res.status(500).json({ error: "Failed to get job suggestions" });
    }
  }
);

export default router;
