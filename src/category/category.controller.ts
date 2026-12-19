import {Controller,Get,Post,Body,Patch,Param,UploadedFile,Req,BadRequestException,UseGuards,UseInterceptors, Delete,} from '@nestjs/common';
import { CategoryService } from './category.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import type { Request } from 'express';
import { Types } from 'mongoose';
import { AuthGuard } from '../common/gaurds/auth.guard.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { fileValidation, uploadBufferToCloudinary } from '../common/utils/multer.utils.js';
import { DeleteCategoryResponse } from '../common/interfaces/Delete.js';
import { AuthorizationGuard } from '../common/gaurds/roles.guard.js';
import { RoleEnum } from '../common/Enum/user.enum.js';

const memoryImageOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (
    _req: Request,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (!fileValidation.image.includes(file.mimetype)) {
      return cb(new BadRequestException(`Invalid file format: ${file.mimetype}`), false);
    }
    cb(null, true);
  },
};

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  // TODO: أضف RolesGuard هنا لو محتاج تتحقق من صلاحية الأدمن
  @Post()
  @UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.ADMIN]))
  @UseInterceptors(FileInterceptor('file', memoryImageOptions))
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() createCategoryDto: CreateCategoryDto,
    @Req() req: Request,
  ) {
    if (!file) {
      throw new BadRequestException('category logo is required');
    }

      const result: any = await uploadBufferToCloudinary(file.buffer, 'categories');
      const logoUrl: string = result.secure_url;
      const adminId=req.user?._id as unknown as Types.ObjectId

    
    return this.categoryService.create(createCategoryDto,logoUrl,adminId);
  }

  @Get()
  findAll() {
    return this.categoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoryService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.ADMIN]))
  @UseInterceptors(FileInterceptor('file', memoryImageOptions))
  async update(@UploadedFile() file: Express.Multer.File,
  @Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto) {
    let logoUrl:string|undefined
    if(file){
      logoUrl= (await uploadBufferToCloudinary(file.buffer, 'categories')).secure_url

    }


    return this.categoryService.update(id, updateCategoryDto,logoUrl);
  }

  @Delete(':id')
  @UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.ADMIN]))
  remove(@Param('id') id: string): Promise<DeleteCategoryResponse> {
    return this.categoryService.remove(id);
  }
}




































// import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, Req, BadRequestException, UseGuards, UseInterceptors } from '@nestjs/common';
// import { CategoryService } from './category.service.js';
// import { CreateCategoryDto } from './dto/create-category.dto.js';
// import { UpdateCategoryDto } from './dto/update-category.dto.js';
// import type { Request } from 'express';
// import { Types } from 'mongoose';
// import { AuthGuard } from '../common/gaurds/auth.guard.js';
// import { FileInterceptor } from '@nestjs/platform-express';
// import multer from 'multer';

// @Controller('category')
// export class CategoryController {
//   constructor(private readonly categoryService: CategoryService) {}


//   //guard Roll guards

//   @Post()
//   @UseGuards(AuthGuard)
//   @UseInterceptors(("file",multerOptions))
//   create(@UploadedFile() file:Express.Multer.File,@Body() createCategoryDto: CreateCategoryDto,@Req()req:Request) {
//     if(!file) throw new BadRequestException("category logo is required")
//       const logoUrl=`http://127.0.0.1:4000/${file.path.replace(/\\/g,'/')}`
//       const adminId=req.user?._id as unknown as Types.ObjectId

    
//     return this.categoryService.create(createCategoryDto,logoUrl,adminId);
//   }

//   @Get()
//   findAll() {
//     return this.categoryService.findAll();
//   }

//   @Get(':id')
//   findOne(@Param('id') id: string) {
//     return this.categoryService.findOne(+id);
//   }

//   @Patch(':id')
//   update(@Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto) {
//     return this.categoryService.update(+id, updateCategoryDto);
//   }
// }
