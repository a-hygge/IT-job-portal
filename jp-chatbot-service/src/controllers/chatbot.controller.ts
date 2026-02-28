import express, { Request, Response } from "express";
import { ChatbotService } from "../services/chatbot.service";
import { verifyToken } from "../utils/auth";

const router = express.Router();
const chatbotService = new ChatbotService();

// Middleware to verify JWT token
router.use(verifyToken);

/**
 * Start a new chat session
 * POST /api/chatbot/sessions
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
 * GET /api/chatbot/applications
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
 * POST /api/chatbot/sessions/:sessionId/start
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
 * POST /api/chatbot/sessions/:sessionId/messages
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
 * GET /api/chatbot/sessions/:sessionId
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

export default router;
