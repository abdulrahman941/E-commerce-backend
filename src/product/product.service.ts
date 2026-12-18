import { BadGatewayException, BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { HProductDocument, Product } from '../Database/models/product.model.js';
import { Category, HCategoryDocument } from '../Database/models/category.model.js';
import { Brand, HBrandDocument } from '../Database/models/brand.model.js';
import { DeleteProductResponse } from '../common/interfaces/Delete.js';
import { HReviewDocument, Review } from '../Database/models/review.model.js';

@Injectable()
export class ProductService {
  constructor(@InjectModel(Product.name)private readonly _productModel:Model<HProductDocument>,@InjectModel(Category.name)private readonly _categoryModel:Model<HCategoryDocument>,@InjectModel(Brand.name)private readonly _brandModel:Model<HBrandDocument>){}
  private async validateBrandCategoryRelationship(brandId:string,categoryId:string):Promise<void>{
    const brand=await this._brandModel.findById(brandId)
    if(!brand)throw new NotFoundException("the assigned brand not exists")
    const supportedCategoryId=brand.categories.map((id)=>id.toString())
    if(!supportedCategoryId.includes(categoryId))throw new BadGatewayException(`Buisness rule:the brand ${brand.name} does not belong to or support the specific category`)
  }
  async create(createProductDto: CreateProductDto,imageUrl:string[],adminId:Types.ObjectId) {
    await this.validateBrandCategoryRelationship(createProductDto.brand,createProductDto.category)
      const newProduct=new this._productModel({
        ...createProductDto,
        images:imageUrl,
        createdBy:adminId
      })
      return(await newProduct.save()).populate("brand category createdBy","-password")
  }

 async  findAll():Promise<HProductDocument[]> {
    return await this._productModel.find().populate("brand category createdBy","-password")
  }

  async findOne(id:Types.ObjectId):Promise<HProductDocument> {
    const product=await this._productModel.findById(id).populate("brand category createdBy","-password")
    if(!product)throw new BadRequestException("Product not found")
    return product
  }

   async update(
  id: Types.ObjectId,
  updateProductDto: UpdateProductDto,
  imageUrl?: string[],
) {
  const existingProduct = await this._productModel.findById(id);
  if (!existingProduct) {
    throw new NotFoundException('Product/Brand with id not found');
  }

  const brandToValidate = updateProductDto.brand ?? existingProduct.brand;
  const categoryToValidate = updateProductDto.category ?? existingProduct.category;

  if (updateProductDto.brand || updateProductDto.category) {
    await this.validateBrandCategoryRelationship(
      brandToValidate,
      categoryToValidate,
    );
  }

  const updatedPayload: any = {
    ...updateProductDto,
  };

  if (imageUrl && imageUrl.length > 0) {
    updatedPayload.logo = imageUrl; // تأكد أن اسم الحقل في Schema يطابق logo ونوعه [String]
  }


  const updatedBrand = await this._productModel.findByIdAndUpdate(
    id,
    updatedPayload,
    { new: true },
  );


  if (!updatedBrand) {
    throw new NotFoundException('Product/Brand with id not found');
  }

  return updatedBrand;
}


async remove(id: string): Promise<DeleteProductResponse> {
    const deletedProduct = await this._productModel.findByIdAndDelete(id).exec();

    if (!deletedProduct) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    return {
      success:true,
      message: 'Product deleted successfully',
      deletedId: id,
    };
  }
 
}
