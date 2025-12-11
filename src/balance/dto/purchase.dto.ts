import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Min, IsOptional } from 'class-validator';

export class PurchaseDto {
    @ApiProperty({
        example: 10.00
    })
    @IsNumber()
    @Min(0.01)
    amount: number;

    @ApiProperty({
        example: 'Shampoo'
    })
    @IsString()
    itemName: string;

    @ApiProperty({
        example: 'soooo cheap',
        required: false
    })
    @IsOptional()
    @IsString()
    description?: string;
}