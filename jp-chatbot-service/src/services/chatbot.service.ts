import { ApplicationService, Application } from "./application.service";
import { RecruitmentService, Recruitment } from "./recruitment.service";
import { FileService } from "./file.service";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatSession {
  id: string;
  userId: number;
  messages: ChatMessage[];
  selectedApplicationId?: number;
  applications?: Application[];
  cvSummary?: string;
}

export class ChatbotService {
  private openai: OpenAI;
  private applicationService: ApplicationService;
  private recruitmentService: RecruitmentService;
  private fileService: FileService;
  private sessions: Map<string, ChatSession> = new Map();

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.applicationService = new ApplicationService();
    this.recruitmentService = new RecruitmentService();
    this.fileService = new FileService();
  }

  /**
   * Get a chat session by ID
   */
  getSession(sessionId: string): ChatSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Create a new chat session for a user
   */
  async createSession(userId: number): Promise<ChatSession> {
    const sessionId = Math.random().toString(36).substring(2, 15);

    const session: ChatSession = {
      id: sessionId,
      userId,
      messages: [
        {
          role: "system",
          content:
            "You are an AI assistant helping users prepare for job interviews and find suitable job opportunities. You will help them understand job requirements, prepare for interviews based on job descriptions, and suggest relevant job opportunities. You can suggest jobs based on skills and experience that users describe in their messages without requiring them to upload a CV. You can also answer questions about job interviews and career advice. Format your responses using markdown for better readability. Use headings, bullet points, bold text, and other markdown features to structure your responses. You have access to tools that can search for job applications the user has made and find relevant job listings to suggest to the user. IMPORTANT: You are ONLY allowed to answer questions related to jobs, recruitment, careers, interviews, or professional development. For any questions not related to these topics, respond with: 'I am a job portal assistant and can only answer questions related to jobs, recruitment, careers, or professional development. Please ask me about job opportunities, interview preparation, or career advice instead.'",
        },
      ],
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Get all applications for a user
   */
  async getUserApplications(userId: number): Promise<Application[]> {
    return this.applicationService.getUserApplications(userId);
  }

  /**
   * Get recruitments with optional filtering
   */
  async getRecruitments(
    limit: number = 10,
    title?: string
  ): Promise<Recruitment[]> {
    return this.recruitmentService.getAllRecruitments(limit, 0, title);
  }

  /**
   * Get all available recruitments for LLM filtering
   */
  async getAllAvailableRecruitments(
    limit: number = 50
  ): Promise<Recruitment[]> {
    return this.recruitmentService.getAllAvailableRecruitments(limit);
  }

  /**
   * Search recruitments by user query using LLM
   */
  async searchRecruitmentsByQuery(
    sessionId: string,
    userQuery: string,
    limit: number = 10
  ): Promise<string> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    // Get all available recruitments
    const allRecruitments = await this.getAllAvailableRecruitments(50);

    if (allRecruitments.length === 0) {
      const noJobsResponse =
        "There are currently no job listings available in the system.";

      // Add the response to the session
      session.messages.push({
        role: "assistant",
        content: noJobsResponse,
      });

      return noJobsResponse;
    }

    // Use LLM to filter and rank the recruitments based on user query
    const filterPrompt = `
You are helping a job seeker find relevant job opportunities.
The user's query or preferences are: "${userQuery}"

Here are the available job listings:
${allRecruitments
  .map(
    (r) =>
      `ID: ${r.id}
   Title: ${r.title}
   Company: ${r.company?.name}
   Job Type: ${r.jobType}
   Salary Range: $${r.minSalary.toLocaleString()} - $${r.maxSalary.toLocaleString()}
   Experience Required: ${r.experience} years
   Description: ${r.content.substring(0, 200)}...`
  )
  .join("\n\n")}

Based on the user's query, select up to ${limit} most relevant job listings.
Return a JSON object with a "jobs" property containing an array of the selected job IDs in order of relevance.
For example: {"jobs": [123, 456, 789]}
Only return the JSON object, nothing else.
`;

    // Call OpenAI to filter the jobs
    const filterResponse = await this.openai.chat.completions.create({
      model: "gpt-4.1-nano-2025-04-14",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that filters job listings based on user preferences. Only respond with job-related information.",
        },
        { role: "user", content: filterPrompt },
      ],
      response_format: { type: "json_object" },
    });

    // Parse the filtered job IDs
    let filteredJobIds: number[] = [];
    try {
      const content = filterResponse.choices[0].message.content || "{}";
      const parsedContent = JSON.parse(content);
      filteredJobIds = Array.isArray(parsedContent.jobs)
        ? parsedContent.jobs
        : [];

      // Convert string IDs to numbers if needed
      filteredJobIds = filteredJobIds.map((id) =>
        typeof id === "string" ? parseInt(id) : id
      );

      // Filter out invalid IDs (non-numbers or NaN)
      filteredJobIds = filteredJobIds.filter((id) => !isNaN(id));
    } catch (error) {
      console.error("Error parsing filtered job IDs:", error);
      // Fallback to using the first few jobs if parsing fails
      filteredJobIds = allRecruitments.slice(0, limit).map((r) => r.id);
    }

    // If no jobs were filtered, take the first few
    if (filteredJobIds.length === 0) {
      filteredJobIds = allRecruitments.slice(0, limit).map((r) => r.id);
    }

    // Get the filtered recruitments by matching IDs
    const filteredRecruitments = allRecruitments
      .filter((recruitment) => filteredJobIds.includes(recruitment.id))
      .sort((a, b) => {
        // Sort by the order in filteredJobIds
        return filteredJobIds.indexOf(a.id) - filteredJobIds.indexOf(b.id);
      });

    // Create the response
    let response = "";
    if (filteredRecruitments.length === 0) {
      response = "No job listings found matching your criteria.";
    } else {
      response = `## Job Opportunities Matching Your Profile: "${userQuery}"\n\n`;

      filteredRecruitments.forEach((recruitment, index) => {
        response += `${index + 1}. **${recruitment.title}** at *${
          recruitment.company?.name
        }*\n`;
        response += `   - Salary Range: $${recruitment.minSalary.toLocaleString()} - $${recruitment.maxSalary.toLocaleString()}\n`;
        response += `   - Job Type: ${recruitment.jobType}\n`;
        response += `   - Experience Required: ${recruitment.experience} years\n\n`;
      });

      // Add some additional helpful information
      response +=
        "\n### Would you like to know more about any of these positions?\n";
      response += "- Ask about specific job requirements\n";
      response += "- Request more details about a particular company\n";
      response += "- Ask for application tips for any of these positions\n";
    }

    // Add the response to the session
    session.messages.push({
      role: "assistant",
      content: response,
    });

    return response;
  }

  /**
   * Process a CV file and generate a summary
   */
  async processCvFile(sessionId: string, fileId: string): Promise<string> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    try {
      // Get the file from the database
      const file = await this.fileService.getFileById(fileId);
      if (!file) {
        throw new Error("File not found");
      }

      // Extract text from the CV
      const cvText = await this.fileService.getFileContent(file.key);

      // Generate a summary using OpenAI
      const summaryResponse = await this.openai.chat.completions.create({
        model: "gpt-4.1-nano-2025-04-14",
        messages: [
          {
            role: "system",
            content:
              "You are an expert CV analyzer. Extract key information from the CV including skills, experience, education, and career objectives. Create a concise summary that can be used for job matching. Only focus on professional information relevant to job matching.",
          },
          {
            role: "user",
            content: `Please analyze this CV and create a summary:\n\n${cvText}`,
          },
        ],
        temperature: 0.3,
      });

      const cvSummary = summaryResponse.choices[0].message.content || "";

      // Store the CV summary in the session
      session.cvSummary = cvSummary;

      return cvSummary;
    } catch (error) {
      console.error("Error processing CV file:", error);
      throw error;
    }
  }

  /**
   * Suggest jobs based on CV summary
   */
  async suggestJobsFromCv(
    sessionId: string,
    limit: number = 10
  ): Promise<string> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    if (!session.cvSummary) {
      throw new Error(
        "No CV summary available. You can either upload your CV, or simply describe your skills, experience, and job preferences in a message."
      );
    }

    try {
      // Get all available recruitments
      const allRecruitments = await this.getAllAvailableRecruitments(50);

      if (allRecruitments.length === 0) {
        return "There are currently no job listings available in the system.";
      }

      // Use LLM to filter and rank the recruitments based on CV summary
      const filterPrompt = `
You are helping a job seeker find relevant job opportunities based on their CV.
Here is the summary of the job seeker's CV:
${session.cvSummary}

Here are the available job listings:
${allRecruitments
  .map(
    (r) =>
      `ID: ${r.id}
   Title: ${r.title}
   Company: ${r.company?.name}
   Job Type: ${r.jobType}
   Salary Range: $${r.minSalary.toLocaleString()} - $${r.maxSalary.toLocaleString()}
   Experience Required: ${r.experience} years
   Description: ${r.content.substring(0, 200)}...`
  )
  .join("\n\n")}

Based on the job seeker's CV summary, select up to ${limit} most relevant job listings.
Return a JSON object with a "jobs" property containing an array of the selected job IDs in order of relevance.
For example: {"jobs": [123, 456, 789]}
Only return the JSON object, nothing else.
`;

      // Call OpenAI to filter the jobs
      const filterResponse = await this.openai.chat.completions.create({
        model: "gpt-4.1-nano-2025-04-14",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful assistant that matches job listings to candidates based on their CV. Only respond with job-related information.",
          },
          { role: "user", content: filterPrompt },
        ],
        response_format: { type: "json_object" },
      });

      // Parse the filtered job IDs
      let filteredJobIds: number[] = [];
      try {
        const content = filterResponse.choices[0].message.content || "{}";
        const parsedContent = JSON.parse(content);
        filteredJobIds = Array.isArray(parsedContent.jobs)
          ? parsedContent.jobs
          : [];

        // Convert string IDs to numbers if needed
        filteredJobIds = filteredJobIds.map((id) =>
          typeof id === "string" ? parseInt(id) : id
        );

        // Filter out invalid IDs (non-numbers or NaN)
        filteredJobIds = filteredJobIds.filter((id) => !isNaN(id));
      } catch (error) {
        console.error("Error parsing filtered job IDs:", error);
        // Fallback to using the first few jobs if parsing fails
        filteredJobIds = allRecruitments.slice(0, limit).map((r) => r.id);
      }

      // If no jobs were filtered, take the first few
      if (filteredJobIds.length === 0) {
        filteredJobIds = allRecruitments.slice(0, limit).map((r) => r.id);
      }

      // Get the filtered recruitments by matching IDs
      const filteredRecruitments = allRecruitments
        .filter((recruitment) => filteredJobIds.includes(recruitment.id))
        .sort((a, b) => {
          // Sort by the order in filteredJobIds
          return filteredJobIds.indexOf(a.id) - filteredJobIds.indexOf(b.id);
        });

      // Create the response
      let response = "";
      if (filteredRecruitments.length === 0) {
        response = "No job listings found matching your CV.";
      } else {
        response = "## Job Opportunities Matching Your CV\n\n";

        filteredRecruitments.forEach((recruitment, index) => {
          response += `${index + 1}. **${recruitment.title}** at *${
            recruitment.company?.name
          }*\n`;
          response += `   - Salary Range: $${recruitment.minSalary.toLocaleString()} - $${recruitment.maxSalary.toLocaleString()}\n`;
          response += `   - Job Type: ${recruitment.jobType}\n`;
          response += `   - Experience Required: ${recruitment.experience} years\n\n`;
        });

        // Add some additional helpful information
        response +=
          "\n### Would you like to know more about any of these positions?\n";
        response += "- Ask about specific job requirements\n";
        response += "- Request more details about a particular company\n";
        response += "- Ask for application tips for any of these positions\n";
      }

      // Add the response to the session messages
      session.messages.push({
        role: "assistant",
        content: response,
      });

      return response;
    } catch (error) {
      console.error("Error suggesting jobs from CV:", error);
      throw error;
    }
  }

  /**
   * Process the initial message to show job options
   */
  async processInitialMessage(sessionId: string): Promise<string> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    try {
      const applications = await this.applicationService.getUserApplications(
        session.userId
      );

      if (applications.length === 0) {
        return "You haven't applied to any jobs yet. Apply to some jobs first to get interview preparation assistance.";
      }

      let response =
        "# Interview Preparation Assistant\n\n## Jobs You've Applied To\n\n";

      applications.forEach((app, index) => {
        response += `${index + 1}. **${app.recruitment?.title}** at *${
          app.recruitment?.company?.name
        }*\n`;
      });

      response +=
        "\n### Getting Started\nPlease select a job by number or name to get interview preparation assistance. I can help you:\n\n" +
        "- Understand the key requirements for the position\n" +
        "- Prepare answers to common interview questions\n" +
        "- Provide tips specific to the company's interview process\n" +
        "- Suggest questions you can ask the interviewer";

      // Store applications in the session for later reference
      session.applications = applications;

      return response;
    } catch (error) {
      console.error("Error processing initial message:", error);
      return "Sorry, I encountered an error while retrieving your job applications. Please try again later.";
    }
  }

  /**
   * Process a user message
   */
  async processMessage(sessionId: string, message: string): Promise<string> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    // Add user message to session
    session.messages.push({
      role: "user",
      content: message,
    });

    // Define the search applications tool
    const searchApplicationsTool = {
      type: "function" as const,
      function: {
        name: "search_applications",
        description:
          "Search for the user's job applications. Use this when the user asks about their job applications or wants to know which jobs they've applied to.",
        parameters: {
          type: "object",
          properties: {},
          required: [],
        },
      },
    };

    // Define the search recruitments tool
    const searchRecruitmentsTool = {
      type: "function" as const,
      function: {
        name: "search_recruitments",
        description:
          "Search for job listings/recruitments in the system to suggest to the user. Use this when the user asks for job recommendations or wants to explore available job opportunities. The system will retrieve all available jobs and you will filter them based on the user's query. Use this tool when the user describes their skills, experience, or job preferences in their message, even if they haven't uploaded a CV.",
        parameters: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description:
                "The user's job search query or preferences to match against available jobs",
            },
            limit: {
              type: "integer",
              description:
                "Maximum number of recruitments to return in the results (default: 10)",
            },
          },
          required: ["query"],
        },
      },
    };

    // Define the CV-based job suggestion tool
    const suggestJobsFromCvTool = {
      type: "function" as const,
      function: {
        name: "suggest_jobs_from_cv",
        description:
          "Suggest jobs based on the user's CV that has been uploaded and analyzed. Use this ONLY when the user explicitly asks for job recommendations based on their CV or resume that they have already uploaded. If the user is describing their skills or experience in a message without mentioning an uploaded CV, use the search_recruitments tool instead.",
        parameters: {
          type: "object",
          properties: {
            limit: {
              type: "integer",
              description:
                "Maximum number of recruitments to return in the results (default: 10)",
            },
          },
          required: [],
        },
      },
    };

    try {
      // Call OpenAI API directly with tools
      const response = await this.openai.chat.completions.create({
        model: "gpt-4.1-nano-2025-04-14",
        messages: session.messages,
        tools: [
          searchApplicationsTool,
          searchRecruitmentsTool,
          suggestJobsFromCvTool,
        ],
        tool_choice: "auto",
        response_format: { type: "text" }, // Ensures we get text that can include markdown
      });

      const responseMessage = response.choices[0].message;

      // Check if the model called a tool
      if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
        const toolCall = responseMessage.tool_calls[0];

        if (toolCall.function.name === "search_applications") {
          // Execute the search applications tool
          const applications =
            await this.applicationService.getUserApplications(session.userId);

          let toolResponse = "";
          if (applications.length === 0) {
            toolResponse = "You haven't applied to any jobs yet.";
          } else {
            toolResponse = "## Your Job Applications\n\n";
            applications.forEach((app, index) => {
              toolResponse += `${index + 1}. **${
                app.recruitment?.title
              }** at *${app.recruitment?.company?.name}*\n`;
            });

            // Add some additional helpful information in markdown format
            toolResponse += "\n\n### What would you like to know?\n";
            toolResponse +=
              "- Select a job by number to get interview preparation advice\n";
            toolResponse +=
              "- Ask about specific requirements for any of these positions\n";
            toolResponse +=
              "- Request tips for preparing for interviews at these companies\n";
          }

          // Add the tool response to the session
          session.messages.push({
            role: "assistant",
            content: toolResponse,
          });

          return toolResponse;
        } else if (toolCall.function.name === "search_recruitments") {
          // Parse the tool call arguments
          const args = JSON.parse(toolCall.function.arguments || "{}");
          const userQuery = args.query || "";
          const limit = args.limit || 10;

          // Call the method to search recruitments based on user query
          const response = await this.searchRecruitmentsByQuery(
            sessionId,
            userQuery,
            limit
          );

          return response;
        } else if (toolCall.function.name === "suggest_jobs_from_cv") {
          // Parse the tool call arguments
          const args = JSON.parse(toolCall.function.arguments || "{}");
          const limit = args.limit || 10;

          try {
            // Check if CV summary exists
            if (!session.cvSummary) {
              const noCvResponse =
                "I don't have your CV information yet. You can either upload your CV, or simply describe your skills, experience, and job preferences in a message, and I'll suggest relevant jobs based on that information. For example, you could say something like 'I am a Java developer with 3 years of experience, looking for remote work opportunities.'";

              // Add the response to the session
              session.messages.push({
                role: "assistant",
                content: noCvResponse,
              });

              return noCvResponse;
            }

            // Use the CV summary to suggest jobs
            const response = await this.suggestJobsFromCv(sessionId, limit);

            return response;
          } catch (error) {
            console.error("Error suggesting jobs from CV:", error);
            const errorResponse =
              "Sorry, I encountered an error while suggesting jobs based on your CV. Please try again later.";

            // Add the error response to the session
            session.messages.push({
              role: "assistant",
              content: errorResponse,
            });

            return errorResponse;
          }
        }
      }

      // For other cases, use the AI response
      const responseContent = responseMessage.content || "";

      // Add assistant response to session
      session.messages.push({
        role: "assistant",
        content: responseContent,
      });

      return responseContent;
    } catch (error) {
      console.error("Error processing message:", error);
      const errorResponse =
        "Sorry, I encountered an error while processing your message. Please try again.";

      // Add error response to session
      session.messages.push({
        role: "assistant",
        content: errorResponse,
      });

      return errorResponse;
    }
  }
}
