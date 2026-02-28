import pool from '../config/database';

export interface Application {
  id: number;
  userId: number;
  recruitmentId: number;
  status: string;
  message: string;
  cvId: string;
  createdAt: Date;
  updatedAt: Date;
  recruitment?: {
    id: number;
    title: string;
    content: string;
    jobType: string;
    minSalary: number;
    maxSalary: number;
    experience: number;
    deadline: Date;
    companyId: number;
    company?: {
      id: number;
      name: string;
      description: string;
      address: string;
      logo?: string;
    };
  };
  cv?: {
    id: string;
    key: string;
    name: string;
    size: number;
    contentType: string;
    url?: string;
  };
}

export class ApplicationService {
  /**
   * Get all applications for a specific user
   */
  async getUserApplications(userId: number): Promise<Application[]> {
    try {
      const result = await pool.query(
        `SELECT a.*, 
                r.id as "recruitmentId", 
                r.title as "recruitmentTitle", 
                r.content as "recruitmentContent",
                r."jobType" as "recruitmentJobType",
                r."minSalary" as "recruitmentMinSalary",
                r."maxSalary" as "recruitmentMaxSalary",
                r.experience as "recruitmentExperience",
                r.deadline as "recruitmentDeadline",
                c.id as "companyId",
                c.name as "companyName",
                c.description as "companyDescription",
                c.address as "companyAddress",
                c.logo as "companyLogo",
                f.id as "cvId",
                f.key as "cvKey",
                f.name as "cvName",
                f.size as "cvSize",
                f."contentType" as "cvContentType"
         FROM "Application" a
         JOIN "Recruitment" r ON a."recruitmentId" = r.id
         JOIN "Company" c ON r."companyId" = c.id
         JOIN "File" f ON a."cvId" = f.id
         WHERE a."userId" = $1`,
        [userId]
      );

      return result.rows.map(row => ({
        id: row.id,
        userId: row.userId,
        recruitmentId: row.recruitmentId,
        status: row.status,
        message: row.message,
        cvId: row.cvId,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        recruitment: {
          id: row.recruitmentId,
          title: row.recruitmentTitle,
          content: row.recruitmentContent,
          jobType: row.recruitmentJobType,
          minSalary: row.recruitmentMinSalary,
          maxSalary: row.recruitmentMaxSalary,
          experience: row.recruitmentExperience,
          deadline: row.recruitmentDeadline,
          companyId: row.companyId,
          company: {
            id: row.companyId,
            name: row.companyName,
            description: row.companyDescription,
            address: row.companyAddress,
            logo: row.companyLogo
          }
        },
        cv: {
          id: row.cvId,
          key: row.cvKey,
          name: row.cvName,
          size: row.cvSize,
          contentType: row.cvContentType
        }
      }));
    } catch (error) {
      console.error('Error fetching user applications:', error);
      throw error;
    }
  }

  /**
   * Get a specific application by ID
   */
  async getApplicationById(applicationId: number): Promise<Application | null> {
    try {
      const result = await pool.query(
        `SELECT a.*, 
                r.id as "recruitmentId", 
                r.title as "recruitmentTitle", 
                r.content as "recruitmentContent",
                r."jobType" as "recruitmentJobType",
                r."minSalary" as "recruitmentMinSalary",
                r."maxSalary" as "recruitmentMaxSalary",
                r.experience as "recruitmentExperience",
                r.deadline as "recruitmentDeadline",
                c.id as "companyId",
                c.name as "companyName",
                c.description as "companyDescription",
                c.address as "companyAddress",
                c.logo as "companyLogo",
                f.id as "cvId",
                f.key as "cvKey",
                f.name as "cvName",
                f.size as "cvSize",
                f."contentType" as "cvContentType"
         FROM "Application" a
         JOIN "Recruitment" r ON a."recruitmentId" = r.id
         JOIN "Company" c ON r."companyId" = c.id
         JOIN "File" f ON a."cvId" = f.id
         WHERE a.id = $1`,
        [applicationId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.userId,
        recruitmentId: row.recruitmentId,
        status: row.status,
        message: row.message,
        cvId: row.cvId,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        recruitment: {
          id: row.recruitmentId,
          title: row.recruitmentTitle,
          content: row.recruitmentContent,
          jobType: row.recruitmentJobType,
          minSalary: row.recruitmentMinSalary,
          maxSalary: row.recruitmentMaxSalary,
          experience: row.recruitmentExperience,
          deadline: row.recruitmentDeadline,
          companyId: row.companyId,
          company: {
            id: row.companyId,
            name: row.companyName,
            description: row.companyDescription,
            address: row.companyAddress,
            logo: row.companyLogo
          }
        },
        cv: {
          id: row.cvId,
          key: row.cvKey,
          name: row.cvName,
          size: row.cvSize,
          contentType: row.cvContentType
        }
      };
    } catch (error) {
      console.error('Error fetching application by ID:', error);
      throw error;
    }
  }
}
