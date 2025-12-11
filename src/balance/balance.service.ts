import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { BalanceHistory, BalanceAction } from '../database/entities/balance-history.entity';
import { PurchaseDto } from './dto/purchase.dto';

@Injectable()
export class BalanceService {
  private readonly logger = new Logger(BalanceService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(BalanceHistory)
    private balanceHistoryRepository: Repository<BalanceHistory>,
    private dataSource: DataSource,
  ) { }

  async purchaseItem(userId: number, purchaseDto: PurchaseDto): Promise<User> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      //в рабочем проекте вынес бы запрос в BalanceRepository
      const user = await queryRunner.manager
        .getRepository(User)
        .createQueryBuilder('user')
        .setLock('pessimistic_write')
        .where('user.id = :id', { id: userId })
        .getOne();

      if (!user) {
        throw new NotFoundException(`User with id ${userId} not found`);
      }

      if (user.balance < purchaseDto.amount) {
        throw new BadRequestException('Low balance');
      }

      const newBalance = Number(user.balance) - purchaseDto.amount;
      await queryRunner.manager
        .getRepository(User)
        .update(userId, { balance: newBalance });

      const history = this.balanceHistoryRepository.create({
        userId,
        action: BalanceAction.PURCHASE,
        amount: purchaseDto.amount,
        description: `Purchase: ${purchaseDto.itemName}`,
      });

      await queryRunner.manager.save(BalanceHistory, history);

      await queryRunner.commitTransaction();

      this.logger.log(`User ${userId} purchased ${purchaseDto.itemName} for $${purchaseDto.amount}`);

      return await this.usersRepository.findOneByOrFail({ id: userId });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Purchase failed for user ${userId}:`, error.message);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getUserBalanceHistory(userId: number): Promise<BalanceHistory[]> {
    return this.balanceHistoryRepository.find({
      where: { userId },
      order: { ts: 'DESC' },
    });
  }

  async checkBalance(userId: number): Promise<{ current: number; fromHistory: number }> {
    const user = await this.usersRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User with id ${userId} not found`);
    }

    const calculatedBalance = await this.calculateBalanceFromHistory(userId);

    return {
      current: Number(user.balance),
      fromHistory: calculatedBalance,
    };
  }

  async calculateBalanceFromHistory(userId: number): Promise<number> {
    const history = await this.balanceHistoryRepository.find({
      where: { userId },
    });

    return history.reduce((balance, record) => {
      switch (record.action) {
        case BalanceAction.PURCHASE:
          return balance - Number(record.amount);
        case BalanceAction.REFUND:
        case BalanceAction.DEPOSIT:
          return balance + Number(record.amount);
        default:
          return balance;
      }
    }, 0);
  }

}