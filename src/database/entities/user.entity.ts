import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { BalanceHistory } from './balance-history.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  balance: number;

  @OneToMany(() => BalanceHistory, (history) => history.user)
  balanceHistory: BalanceHistory[];
}