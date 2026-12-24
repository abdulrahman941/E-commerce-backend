import { IsInt, Min } from 'class-validator';

export class UpdateCartItemDto {
  @IsInt()
  @Min(1) // أو 0 لو عايز تسمح بالمسح لما الكمية تبقى صفر
  quantity: number;
}