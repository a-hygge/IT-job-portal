import pool from "../config/database";
import AWS from "aws-sdk";
import dotenv from "dotenv";
// Use require for pdf-parse as it may not support ES modules
const pdfParse = require("pdf-parse");

dotenv.config();

export interface File {
  id: string;
  key: string;
  name: string;
  size: number;
  contentType: string;
  createdById: number;
  createdAt: Date;
  updatedAt: Date;
}

export class FileService {
  private s3Client: AWS.S3;
  private bucketName: string;

  constructor() {
    // Initialize S3 client
    this.s3Client = new AWS.S3({
      region: process.env.AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
      },
    });
    this.bucketName = process.env.AWS_S3_BUCKET_NAME || "jp-file-storage";
  }

  /**
   * Get file by ID
   */
  async getFileById(fileId: string): Promise<File | null> {
    try {
      const result = await pool.query('SELECT * FROM "File" WHERE id = $1', [
        fileId,
      ]);

      if (result.rows.length === 0) {
        return null;
      }

      return result.rows[0];
    } catch (error) {
      console.error("Error fetching file by ID:", error);
      throw error;
    }
  }

  /**
   * Generate a signed URL for a file
   */
  async getSignedUrl(fileKey: string): Promise<string> {
    try {
      const params = {
        Bucket: this.bucketName,
        Key: fileKey,
        Expires: 3600, // URL expires in 1 hour
      };

      const url = this.s3Client.getSignedUrl("getObject", params);

      return url;
    } catch (error) {
      console.error("Error generating signed URL:", error);
      throw error;
    }
  }

  /**
   * Get file content as text (for CV parsing)
   */
  async getFileContent(fileKey: string): Promise<string> {
    try {
      console.log(`Attempting to get content for file with key: ${fileKey}`);

      // Get the file from S3
      const params = {
        Bucket: this.bucketName,
        Key: fileKey,
      };

      const fileObject = await this.s3Client.getObject(params).promise();

      if (!fileObject.Body) {
        throw new Error("File body is empty");
      }

      // Parse the PDF content to text
      try {
        const pdfData = await pdfParse(fileObject.Body);

        // Return the text content
        return pdfData.text;
      } catch (pdfError) {
        console.error("Error parsing PDF:", pdfError);
        // Return a basic extraction if PDF parsing fails
        return `Failed to parse PDF content. File key: ${fileKey}`;
      }
    } catch (error) {
      console.error(`Error getting file content for key ${fileKey}:`, error);
      throw error;
    }
  }

  /**
   * Get file by key
   */
  async getFileByKey(fileKey: string): Promise<File | null> {
    try {
      const result = await pool.query('SELECT * FROM "File" WHERE key = $1', [
        fileKey,
      ]);

      if (result.rows.length === 0) {
        return null;
      }

      return result.rows[0];
    } catch (error) {
      console.error("Error fetching file by key:", error);
      throw error;
    }
  }
}
