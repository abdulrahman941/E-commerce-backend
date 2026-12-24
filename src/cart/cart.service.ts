import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cart, HCartDocument } from '../Database/models/cart.model.js';
import { HProductDocument, Product } from '../Database/models/product.model.js';
import { Model, Types } from 'mongoose';
import { AddToCartDto } from './dto/create-cart.dto.js';

@Injectable()
export class CartService {
  constructor(@InjectModel(Cart.name)private readonly _cartModel:Model<HCartDocument>,@InjectModel(Product.name)private readonly _productModel:Model<HProductDocument>){}
 private recalculateCartTotal(cart:HCartDocument):void{
  let total=0
  for(const item of cart.items){
    item.subTotal=item.quantity*item.pricePerUnit
    total+=item.subTotal
  }
  cart.totalPrice=total
 }
 
  async addToCart(userId:string,dto:AddToCartDto):Promise<HCartDocument>{
  const {productId,quantity}=dto
  const product=await this._productModel.findById(productId)
  if(!product)throw new NotFoundException("product not found")
  if(product.stock<quantity)throw new BadRequestException(`Insuffecent stock. only ${product.stock} units available`)
  let cart=await this._cartModel.findOne({user:userId})
  if(!cart){
    cart=new this._cartModel({user:userId,items:[]})
  }
  const existingItemsIndex=cart.items.findIndex((item)=>item.product.toString()===productId)
  if(existingItemsIndex>-1){
    const targetNewQuantity=cart.items[existingItemsIndex].quantity +quantity
    if(product.stock<targetNewQuantity){
    throw new BadRequestException(`cannot add. combined cart total ${targetNewQuantity} exceeds available stock ${product.stock}`)
  }
  cart.items[existingItemsIndex].quantity=targetNewQuantity

  }else{
    cart.items.push({product:productId,quantity,pricePerUnit:product.price,subTotal:quantity*product.price})
  }
  this.recalculateCartTotal(cart)
  return (await cart.save()).populate("items.product")
 }

 async getCart(userId:string){
 let cart=await this._cartModel.findOne({user:userId}).populate("items.product")
 if(!cart){
    cart=new this._cartModel({user:userId,items:[]})
    await cart.save()
 }
  return cart
 }

  async updateItem(userId: string, productId: string, quantity: number) {
  const cart = await this._cartModel.findOne({ user: userId });
  if (!cart) throw new NotFoundException("cart not found for this user context session");

  const item = cart.items.find((item) => item.product.toString() === productId);
  if (!item) throw new NotFoundException("product not found in cart");

  if (quantity <= 0) {
    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
  } else {
    item.quantity = quantity;
  }

  this.recalculateCartTotal(cart);

  return (await cart.save()).populate("items.product");
}

  async removeItem(userId:string,productId:string){
 const cart=await this._cartModel.findOne({user:userId})
 if(!cart) throw new NotFoundException("cart not found for this user context session")
  cart.items=cart.items.filter((item)=>item.product.toString()!==productId)
  this.recalculateCartTotal(cart)
    
  return (await cart.save()).populate("items.product")
 }
}
