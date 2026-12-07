import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, HCategoryDocument } from '../Database/models/category.model.js';
import { DeleteCategoryResponse } from '../common/interfaces/Delete.js';

@Injectable()
export class CategoryService {
  constructor(@InjectModel(Category.name) private readonly _categoryModel:Model<HCategoryDocument>){}
  async create(createCategoryDto: CreateCategoryDto,logoUrl:string,adminId:Types.ObjectId) {
     const { name } = createCategoryDto;

    // 1) افحص لو الاسم موجود قبل كده
    const exists = await this._categoryModel.findOne({ name });
    if (exists) {
      throw new ConflictException(`Category name "${name}" already exists`);
    }
    const newCategory=new this._categoryModel({
      ...createCategoryDto,
      logo:logoUrl,
      createdBy:adminId
    })
    
    return newCategory.save()
     
  }

  findAll() {
    return this._categoryModel.find();
  }

  findOne(id: string) {
    return this._categoryModel.findById(id)
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto,logoUrl?:string) {
    const updatedpayload:any={...updateCategoryDto}    
    if(logoUrl)updatedpayload.logo=logoUrl
    const updatedcategory=await this._categoryModel.findByIdAndUpdate(id,updatedpayload,{returnDocument:"after"}).populate("createdBy","-password")
    
    if(!updatedcategory)throw new NotFoundException("updated not found")
      return updatedcategory
  }

  async remove(id: string): Promise<DeleteCategoryResponse> {
    const deletedCategory = await this._categoryModel.findByIdAndDelete(id).exec();

    if (!deletedCategory) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }

    return {
      message: 'Category deleted successfully',
      deletedId: id,
    };
  }

}
