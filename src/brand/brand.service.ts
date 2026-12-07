import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto.js';
import { UpdateBrandDto } from './dto/update-brand.dto.js';
import { Model, Types } from 'mongoose';
import { Brand, HBrandDocument } from '../Database/models/brand.model.js';
import { InjectModel } from '@nestjs/mongoose';
import { Category, HCategoryDocument } from '../Database/models/category.model.js';
import { DeleteBrandResponse } from '../common/interfaces/Delete.js';

@Injectable()
export class BrandService {
  constructor(@InjectModel(Brand.name)private readonly _brandModel:Model<HBrandDocument>,@InjectModel(Category.name)private readonly _categoryModel:Model<HCategoryDocument>){}
  private async verifyCategoriesExists(categoryId:string[]):Promise<void>{
    const existingCount=await this._categoryModel.countDocuments({_id:{$in:categoryId}})
    if(existingCount!==categoryId.length)throw new BadRequestException("Database Integrity failure:one or more provided category id do nt exisit in DB")
  }
  async create(createBrandDto: CreateBrandDto,logoUrl:string,adminId:Types.ObjectId) {
    await this.verifyCategoriesExists(createBrandDto.categories)
    const newBrand=new this._brandModel({
    ...createBrandDto,
    logo:logoUrl,
    createdBy:adminId
  })
  return (await newBrand.save()).populate("categories")

  }

  findAll() {
    return this._brandModel.find().populate("categories","name logo").populate("createdBy","fristName lastName email")
    }

  async findOne(id: Types.ObjectId) {
    const brand=await this._brandModel.findById(id).populate("categories","name logo").populate("createdBy","fristName lastName email")
  if(!brand)throw new NotFoundException(`brand with ${id} not found`)
    return brand
  }

  async update(id: Types.ObjectId, updateBrandDto: UpdateBrandDto,logoUrl?:string) {
    if(updateBrandDto.categories) await this.verifyCategoriesExists(updateBrandDto.categories)

  
    const updatedpayload:any={...updateBrandDto}
    if(logoUrl) updatedpayload.logo=logoUrl
    const updatedBrand=await this._brandModel.findByIdAndUpdate(id,updatedpayload,{returnDocument:"after"})
    if(!updatedpayload)throw new NotFoundException("brands with id not found")

    return updatedBrand
  }

  async remove(id: string): Promise<DeleteBrandResponse> {
    const deletedBrand = await this._brandModel.findByIdAndDelete(id).exec();

    if (!deletedBrand) {
      throw new NotFoundException(`Brand with ID "${id}" not found`);
    }

    return {
      message: 'Brand deleted successfully',
      deletedId: id,
    };
  }

}
