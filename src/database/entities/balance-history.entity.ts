import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';

//В рабочем проекте вынес бы в отдельный файл
export enum BalanceAction {
    PURCHASE = 'purchase',
    REFUND = 'refund',
    DEPOSIT = 'deposit'
}

@Entity('balance_history')
export class BalanceHistory {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, (user) => user.balanceHistory)
    user: User;

    @Column()
    userId: number;

    @Column({
        type: 'enum',
        enum: BalanceAction
    })
    action: BalanceAction;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount: number;

    @CreateDateColumn()
    ts: Date;

    @Column({ nullable: true })
    description: string;
}