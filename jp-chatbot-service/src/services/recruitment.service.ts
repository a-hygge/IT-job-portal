import pool from "../config/database";

export interface Recruitment {
  id: number;
  title: string;
  content: string;
  jobType: string;
  minSalary: number;
  maxSalary: number;
  experience: number;
  deadline: Date;
  companyId: number;
  createdAt: Date;
  updatedAt: Date;
  company?: {
    id: number;
    name: string;
    description: string;
    address: string;
    logo?: string;
  };
}

export class RecruitmentService {
  /**
   * Get all recruitments with optional filtering
   */
  async getAllRecruitments(
    limit: number = 10,
    offset: number = 0,
    title?: string
  ): Promise<Recruitment[]> {
    try {
      let query = `
        SELECT r.*,
               c.id as "companyId",
               c.name as "companyName",
               c.description as "companyDescription",
               c.address as "companyAddress",
               c.logo as "companyLogo"
        FROM "Recruitment" r
        JOIN "Company" c ON r."companyId" = c.id
        WHERE 1=1
      `;

      const queryParams: any[] = [];

      // Add title filter if provided
      if (title) {
        query += ` AND r.title ILIKE $${queryParams.length + 1}`;
        queryParams.push(`%${title}%`);
      }

      // Add pagination
      query += ` ORDER BY r."createdAt" DESC LIMIT $${
        queryParams.length + 1
      } OFFSET $${queryParams.length + 2}`;
      queryParams.push(limit, offset);

      const result = await pool.query(query, queryParams);

      return result.rows.map((row) => ({
        id: row.id,
        title: row.title,
        content: row.content,
        jobType: row.jobType,
        minSalary: row.minSalary,
        maxSalary: row.maxSalary,
        experience: row.experience,
        deadline: row.deadline,
        companyId: row.companyId,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        company: {
          id: row.companyId,
          name: row.companyName,
          description: row.companyDescription,
          address: row.companyAddress,
          logo: row.companyLogo,
        },
      }));
    } catch (error) {
      console.error("Error fetching recruitments:", error);
      throw error;
    }
  }

  /**
   * Get all available recruitments without filtering
   * This retrieves all recruitments for LLM to filter based on user query
   */
  async getAllAvailableRecruitments(
    limit: number = 50
  ): Promise<Recruitment[]> {
    try {
      const query = `
        SELECT r.*,
               c.id as "companyId",
               c.name as "companyName",
               c.description as "companyDescription",
               c.address as "companyAddress",
               c.logo as "companyLogo"
        FROM "Recruitment" r
        JOIN "Company" c ON r."companyId" = c.id
        WHERE r.deadline > NOW()
        ORDER BY r."createdAt" DESC
        LIMIT $1
      `;

      const result = await pool.query(query, [limit]);

      return result.rows.map((row) => ({
        id: row.id,
        title: row.title,
        content: row.content,
        jobType: row.jobType,
        minSalary: row.minSalary,
        maxSalary: row.maxSalary,
        experience: row.experience,
        deadline: row.deadline,
        companyId: row.companyId,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        company: {
          id: row.companyId,
          name: row.companyName,
          description: row.companyDescription,
          address: row.companyAddress,
          logo: row.companyLogo,
        },
      }));
    } catch (error) {
      console.error("Error fetching all available recruitments:", error);
      throw error;
    }
  }

  /**
   * Get a specific recruitment by ID
   */
  async getRecruitmentById(recruitmentId: number): Promise<Recruitment | null> {
    try {
      const result = await pool.query(
        `SELECT r.*,
                c.id as "companyId",
                c.name as "companyName",
                c.description as "companyDescription",
                c.address as "companyAddress",
                c.logo as "companyLogo"
         FROM "Recruitment" r
         JOIN "Company" c ON r."companyId" = c.id
         WHERE r.id = $1`,
        [recruitmentId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return {
        id: row.id,
        title: row.title,
        content: row.content,
        jobType: row.jobType,
        minSalary: row.minSalary,
        maxSalary: row.maxSalary,
        experience: row.experience,
        deadline: row.deadline,
        companyId: row.companyId,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        company: {
          id: row.companyId,
          name: row.companyName,
          description: row.companyDescription,
          address: row.companyAddress,
          logo: row.companyLogo,
        },
      };
    } catch (error) {
      console.error("Error fetching recruitment by ID:", error);
      throw error;
    }
  }
}
