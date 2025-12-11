import { Module } from '@nestjs/common';
import { BalanceController } from './balance.controller';
import { BalanceService } from './balance.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { BalanceHistory } from 'src/database/entities/balance-history.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, BalanceHistory])],
  controllers: [BalanceController],
  providers: [BalanceService]
})
export class BalanceModule { }
