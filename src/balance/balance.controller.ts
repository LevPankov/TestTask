import { Controller, Post, Body, Param, Get, UsePipes, ValidationPipe } from '@nestjs/common';
import { BalanceService } from './balance.service';
import { PurchaseDto } from './dto/purchase.dto';
import { BalanceHistory } from '../database/entities/balance-history.entity';
import { ApiBody, ApiParam, ApiResponse } from '@nestjs/swagger';

@Controller('balance')
export class BalanceController {
    constructor(private readonly balanceService: BalanceService) { }

    @Post('purchase/:userId')
    @ApiParam({ name: 'userId' })
    @ApiBody({ type: PurchaseDto })
    @ApiResponse({ status: 200, description: 'Retruns new balance after purchase' })
    @ApiResponse({ status: 400, description: 'Error message' })
    @ApiResponse({ status: 404, description: 'UserId not found' })
    @UsePipes(new ValidationPipe({ transform: true }))
    async purchase(
        @Param('userId') userId: number,
        @Body() purchaseDto: PurchaseDto,
    ): Promise<{ newBalance: number }> {
        const user = await this.balanceService.purchaseItem(userId, purchaseDto);

        return {
            newBalance: Number(user.balance),
        };
    }

    @Get('history/:userId')
    @ApiParam({ name: 'userId' })
    @ApiResponse({ status: 200, description: "Retruns user's purchase history (Empy array if user doesn't exist)" })
    async getHistory(
        @Param('userId') userId: number,
    ): Promise<BalanceHistory[]> {
        return this.balanceService.getUserBalanceHistory(userId);
    }

    @Get('check-balance/:userId')
    @ApiParam({ name: 'userId' })
    @ApiResponse({ status: 200, description: "Retruns user's current balance and the sum of all transactions" })
    async checkBalance(
        @Param('userId') userId: number,
    ): Promise<{ current: number; fromHistory: number }> {
        return this.balanceService.checkBalance(userId);
    }
}