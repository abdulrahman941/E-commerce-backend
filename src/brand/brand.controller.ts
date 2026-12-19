import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, BadRequestException, UploadedFile, Req, UseGuards } from '@nestjs/common';
import { BrandService } from './brand.service.js';
import { CreateBrandDto } from './dto/create-brand.dto.js';
import { UpdateBrandDto } from './dto/update-brand.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { fileValidation, uploadBufferToCloudinary } from '../common/utils/multer.utils.js';
import { Types } from 'mongoose';
import type { Request } from 'express';
import { AuthGuard } from '../common/gaurds/auth.guard.js';
import { DeleteBrandResponse } from '../common/interfaces/Delete.js';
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

@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  // TODO: أضف RolesGuard هنا لو محتاج تتحقق من صلاحية الأدمن
  @Post()
  @UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.ADMIN]))
   @UseInterceptors(FileInterceptor('file', memoryImageOptions))
   async create(
     @UploadedFile() file: Express.Multer.File,
     @Body() createCategoryDto: CreateBrandDto,
     @Req() req: Request,
   ) {
     if (!file) {
       throw new BadRequestException('brand logo is required');
     }
 
       const result: any = await uploadBufferToCloudinary(file.buffer, 'categories');
       const logoUrl: string = result.secure_url;
       const adminId=req.user?._id as unknown as Types.ObjectId
 
     
     return this.brandService.create(createCategoryDto,logoUrl,adminId);
   }

  @Get()
  findAll() {
    return this.brandService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: Types.ObjectId) {
    return this.brandService.findOne(id);
  }
  
  @Patch(':id')
  @UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.ADMIN]))
  @UseInterceptors(FileInterceptor('file', memoryImageOptions))
 async update(@Param('id') id: Types.ObjectId, @Body() updateBrandDto: UpdateBrandDto,@UploadedFile() file:Express.Multer.File) {
     const result: any = await uploadBufferToCloudinary(file.buffer, 'categories');
     let logoUrl:string|undefined = result.secure_url;
    if(file) logoUrl
    return this.brandService.update(id, updateBrandDto,logoUrl);
  }

  @Delete(':id')
  @UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.ADMIN]))
  remove(@Param('id') id: string): Promise<DeleteBrandResponse> {
    return this.brandService.remove(id);
  }
}
