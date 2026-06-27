import EmailRepository from "../repositories/emailRepository";
import { mailTransporter } from "../utils/mail";
import type { ServiceResponse } from "../types/api";

class EmailService {
  static async createEmail({
    emailName,
  }: {
    emailName: string;
  }): Promise<ServiceResponse<any>> {
    try {
      const findEmail = await EmailRepository.getOneEmail({ emailName });
      if (findEmail) {
        return {
          status: false,
          status_code: 403,
          message: "emailName sudah digunakan",
          data: null,
        };
      }
      if (!emailName) {
        return {
          status: false,
          status_code: 403,
          message: "emailId dan emailName wajib diisi",
          data: null,
        };
      }

      const newEmail = await EmailRepository.createEmail({
        emailName,
      });
      return {
        status: true,
        status_code: 201,
        message: "Email berhasil dibuat",
        data: newEmail,
      };
    } catch (error) {
      console.log(error);

      return {
        status: false,
        status_code: 500,
        message: "Error" + (error as Error).message,
        data: null,
      };
    }
  }

  static async getEmails({
    sort,
    order,
  }: {
    sort?: string;
    order?: string;
  }): Promise<ServiceResponse<any>> {
    try {
      const emails = await EmailRepository.getEmails({ sort, order });
      return {
        status: true,
        status_code: 200,
        message: "Daftar email berhasil diambil",
        data: emails,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Error" + (error as Error).message,
        data: null,
      };
    }
  }

  static async getEmailByEmail({
    emailName,
  }: {
    emailName: string;
  }): Promise<ServiceResponse<any>> {
    try {
      if (!emailName) {
        return {
          status: false,
          status_code: 403,
          message: "emailName wajib diisi",
        };
      }

      const emails = await EmailRepository.getEmailByEmail({ emailName });
      return {
        status: true,
        status_code: 200,
        message: "Email ditemukan",
        data: emails,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Error" + (error as Error).message,
        data: null,
      };
    }
  }

  static async updateEmail({
    id,
    emailName,
  }: {
    id: number | string;
    emailName: string;
  }): Promise<ServiceResponse<any>> {
    try {
      const numericId = Number(id);
      const getEmail = await EmailRepository.getEmailById({ id: numericId });

      if (!getEmail) {
        return {
          status: false,
          status_code: 404,
          message: "No email found",
          data: null,
        };
      }

      const update = await EmailRepository.updateEmail({
        id: numericId,
        emailName,
      });
      return {
        status: true,
        status_code: 200,
        message: "Email updated successfully",
        data: update,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Server Error" + error,
        data: null,
      };
    }
  }

  static async deleteEmail({
    id,
  }: {
    id: number | string;
  }): Promise<ServiceResponse<any>> {
    try {
      const numericId = Number(id);
      const getEmail = await EmailRepository.getEmailById({ id: numericId });

      if (!getEmail) {
        return {
          status: false,
          status_code: 404,
          message: "No email found",
          data: null,
        };
      }

      const update = await EmailRepository.deleteEmail({ id: numericId });
      return {
        status: true,
        status_code: 200,
        message: "Email deleted successfully",
        data: update,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Server Error" + error,
        data: null,
      };
    }
  }

  static async sendEmail(
    to: string | string[],
    subject: string,
    html: string
  ): Promise<void> {
    const mailOptions = {
      from: `"SamViewer Reports" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    };
    await mailTransporter.sendMail(mailOptions);
  }
}

export default EmailService;
