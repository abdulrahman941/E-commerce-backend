import { Controller, Get, Post, Body, Patch, Param, UseGuards, UseInterceptors, BadRequestException, Req, UploadedFiles, Delete } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AuthGuard } from '../common/gaurds/auth.guard.js';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { fileValidation, uploadBufferToCloudinary } from '../common/utils/multer.utils.js';
import type{ Request } from 'express';
import { Types } from 'mongoose';
import { ParseMongoIdPipe } from '../common/pipes/parse-mongo-id.pipe.js';
import { DeleteProductResponse } from '../common/interfaces/Delete.js';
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


@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.ADMIN]))
  @UseInterceptors(FilesInterceptor("files",10,memoryImageOptions))
  async create(@Body() createProductDto: CreateProductDto,@Req() req:Request,@UploadedFiles()files:Express.Multer.File[],) {
    if(!files)throw new BadRequestException("product image must be required")
     const uploadedresult: any = await Promise.all(files.map((file:Express.Multer.File)=>uploadBufferToCloudinary(file.buffer,"product")))
    const imageUrl:string[] = uploadedresult.map((result:any)=>result.secure_url);
    const adminId=req.user?._id as Types.ObjectId
    

    return this.productService.create(createProductDto,imageUrl,adminId);
  }

  @Get()
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: Types.ObjectId) {
    return this.productService.findOne(id);
  }

  @Patch(':id')
@UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.ADMIN]))
@UseInterceptors(FilesInterceptor('files', 10, memoryImageOptions))
async update(
  @Param('id',ParseMongoIdPipe) id:Types.ObjectId,
  @Body() updateProductDto: UpdateProductDto,
  @UploadedFiles() files: Express.Multer.File[],
  @Req() req: any,
) {

  let imageUrl: string[] | undefined;

  if (files && files.length > 0) {
    const uploadedResult: any[] = await Promise.all(
      files.map((file: Express.Multer.File) =>
        uploadBufferToCloudinary(file.buffer, 'product'),
      ),
    );
    imageUrl = uploadedResult.map((result: any) => result.secure_url);
  }

  const adminId = req.user?._id as Types.ObjectId;

  return this.productService.update(id, updateProductDto, imageUrl);
}

@Delete(':id')
  remove(@Param('id') id: string): Promise<DeleteProductResponse> {
    return this.productService.remove(id);
  }
  
}
