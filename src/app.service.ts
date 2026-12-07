import { Injectable } from '@nestjs/common';
import { Cat } from './app.controller.js';

@Injectable()
export class AppService {
  private readonly cats:Cat[]=[]
  getHello(): string {
    return 'Hello World!';
  }
  create(cat:Cat){
    this.cats.push(cat)
  }
  findall(){
    return this.cats
  }
}
