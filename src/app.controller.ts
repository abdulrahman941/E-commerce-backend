import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service.js';
import { ConfigService } from '@nestjs/config';

export interface Cat{
  name:string
  age:number
  breed:string
}
@Controller()
export class AppController {
  constructor(private readonly appService: AppService, private configService:ConfigService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
  @Get("test")
getTest():string{
  return "test"
}
  @Get("/port")
  getAppPort(){
    const port=this.configService.get<number>("port")
    return {message:`application is running on port${port}`}
  }
  @Post("cat")
  create(@Body() createCatDto:Cat){
    return this.appService.create(createCatDto)
  }
  @Get("cat")
  findall(){
   return this.appService.findall()
  }
}
