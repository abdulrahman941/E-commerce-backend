import { Injectable } from '@nestjs/common';
import { createTransport } from 'nodemailer';

@Injectable()
export class MailService {
  private transporter = createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT),
    auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
  });

  async sendVerificationOtp(email: string, otp: string | number) {
    await this.transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: email,
      subject: 'Verify your email',
      html: `
        <div style="font-family:Arial,sans-serif">
          <h2>Email verification</h2>
          <p>Your verification code is:</p>
          <h1 style="letter-spacing:4px">${otp}</h1>
          <p>This code expires soon. If you didn't request it, ignore this email.</p>
        </div>`,
    });
  }
}




















// import { Injectable, Logger } from '@nestjs/common';
// import { MailerService } from '@nestjs-modules/mailer';
// import { join } from 'node:path';
// import { readFileSync } from 'node:fs';
// import ejs from 'ejs'
// @Injectable()
// export class MailService {
//     private readonly logger=new Logger(MailService.name)
//     constructor(private readonly _mailerService:MailerService){}
//     async sendVerificationOtp(email:string,otp:string):Promise<void>{
//     try {
//         const templatePath = join(process.cwd(), 'src', 'mail', 'template', 'otp.ejs');
//         const rawTemplate = readFileSync(templatePath, 'utf-8');
//         const renderedHtml = ejs.render(rawTemplate, { confirmEmailOTP: otp });
//         await this._mailerService.sendMail({
//             to:email,
//             subject:"your account activation code",
//             html:renderedHtml
//             // html:`<h2>your oto is:${otp}</h2>`
//             // template:"otp",
//             // context:{confirmEmailOTP:String(otp)}
//         })
//     } catch (error:any) {
//         this.logger.error(`failed to send verification otp to ${email}:${error.message}`)
//     }
//     }
// }
