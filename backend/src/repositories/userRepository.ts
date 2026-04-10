import { AppDataSource } from '../config/database';
import { User } from '../entities/User';

const repo = () => AppDataSource.getRepository(User);

export const findByEmail = (email: string): Promise<User | null> =>
  repo()
    .createQueryBuilder('user')
    .addSelect('user.password')
    .where('user.email = :email', { email })
    .getOne();

export const findById = (id: string): Promise<User | null> =>
  repo().findOneBy({ id });

export const create = (data: Pick<User, 'name' | 'email' | 'password'>): Promise<User> => {
  const user = repo().create(data);
  return repo().save(user);
};
