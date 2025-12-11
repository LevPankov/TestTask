import { Module, Global, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './entities/user.entity';
import { BalanceHistory } from './entities/balance-history.entity';
import { DataSource } from 'typeorm';

@Global()
@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                host: configService.get('pg.host'),
                port: configService.get('pg.port'),
                username: configService.get('pg.username'),
                password: configService.get('pg.password'),
                database: configService.get('pg.database'),
                entities: [User, BalanceHistory],
                synchronize: true,  //не для проды
            }),
            inject: [ConfigService],
        }),
    ],
})
export class DatabaseModule implements OnModuleInit {
    constructor(
        private readonly dataSource: DataSource,
    ) { }

    async onModuleInit() {
        await this.initialData();
    }

    //заполнение таблицы
    async initialData() {
        const userRepository = this.dataSource.getRepository(User);

        const existingUser = await userRepository.findOneBy({ id: 1 });

        if (!existingUser) {
            const user = userRepository.create({
                id: 1,
                balance: 1000.00,
            });

            await userRepository.save(user);
            console.log('✅ Initial user created with id: 1 and balance: 1000');
        }
    }
}

