import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import ejs from 'ejs'
@Injectable()
export class MailService {
    private readonly logger=new Logger(MailService.name)
    constructor(private readonly _mailerService:MailerService){}
    async sendVerificationOtp(email:string,otp:string):Promise<void>{
    try {
        const templatePath = join(process.cwd(), 'src', 'mail', 'template', 'otp.ejs');
        const rawTemplate = readFileSync(templatePath, 'utf-8');
        const renderedHtml = ejs.render(rawTemplate, { confirmEmailOTP: otp });
        await this._mailerService.sendMail({
            to:email,
            subject:"your account activation code",
            html:renderedHtml
            // html:`<h2>your oto is:${otp}</h2>`
            // template:"otp",
            // context:{confirmEmailOTP:String(otp)}
        })
    } catch (error:any) {
        this.logger.error(`failed to send verification otp to ${email}:${error.message}`)
    }
    }
}
