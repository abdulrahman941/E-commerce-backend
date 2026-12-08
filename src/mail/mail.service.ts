import { Injectable } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import ejs from 'ejs';
import { join } from 'node:path';

@Injectable()
export class MailService {
  private transporter = createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT),
    auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
  });

  async sendMail(opts: {
    to: string;
    subject: string;
    template: string;
    context?: object;
  }) {
    const html = await ejs.renderFile(
      join(process.cwd(), 'templates', `${opts.template}.ejs`),
      opts.context ?? {},
    );
    await this.transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: opts.to,
      subject: opts.subject,
      html,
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
