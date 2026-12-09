import { ApiError } from '../../utils/ApiError.js';
import * as repo from './transactions.repository.js';
import * as categoriesRepo from '../categories/categories.repository.js';

async function assertCategory(userId, categoryId) {
    if (!(await categoriesRepo.findOne(userId, categoryId))) {
        throw ApiError.badRequest('Category not found');
    }
}

async function getOwned(userId, id) {
    const tx = await repo.findOne(userId, id);
    if (!tx) throw ApiError.notFound('Transaction not found');
    return tx;
}
export const list = (userId, query) => repo.list(userId, query);
export const getOne = (userId, id) => getOwned(userId, id);
export async function create(userId, data) {
    await assertCategory(userId, data.categoryId);
    return repo.create({ ...data, userId });
}
export async function update(userId, id, data) {
    await getOwned(userId, id);
    if (data.categoryId) await assertCategory(userId, data.categoryId);
    return repo.update(id, data);
}
export async function remove(userId, id) {
    await getOwned(userId, id);
    await repo.softDelete(id);
}

