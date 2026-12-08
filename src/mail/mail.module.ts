import { Module } from '@nestjs/common';
import { MailService } from './mail.service.js';

@Module({
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}













// import { Module } from '@nestjs/common';
// import { MailService } from './mail.service.js';
// import { MailerModule } from '@nestjs-modules/mailer';
// import { ConfigModule, ConfigService } from '@nestjs/config';
// import { dirname, join} from 'node:path';
// import { EjsAdapter } from '@nestjs-modules/mailer/adapters/ejs.adapter';
// import { fileURLToPath } from 'node:url';

// const __filename=fileURLToPath(import.meta.url)
// const __dirname=dirname(__filename)
// @Module({
//   imports:[
//    MailerModule.forRootAsync({
//    imports:[ConfigModule],
//    useFactory:async(configService:ConfigService)=>({
//     transport:{
//       service:"gmail",
//       auth:{
//         user:configService.get<string>("mail_user"),
//         pass:configService.get<string>("mail_pass"),
//       },
//       default:{
//         from:`"No Reply" <${configService.get<string>("mail_user")}>`
//       },
//       template:{
//         dir:join(process.cwd(),"src","mail","template"),               
//         adapter:new EjsAdapter(),
//         options:{strict:false}
//       }
//     },
//    }),
//     inject:[ConfigService],
//    }),
//   ],
//   providers: [MailService],
//   exports:[MailService]
// })
// export class MailModule {}
