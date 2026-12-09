import { ApiError } from '../../utils/ApiError.js';
import * as repo from './categories.repository.js';

async function getOwned(userId, id) {
    const cat = await repo.findOne(userId, id);
    if (!cat) throw ApiError.notFound('Category not found');
    return cat;
}

export const list = (userId) => repo.list(userId);

export const create = (userId, data) => repo.create({ ...data, userId });

export async function update(userId, id, data) {
    await getOwned(userId, id);
    return repo.update(id, data);
}

export async function remove(userId, id) {
    await getOwned(userId, id);
    if ((await repo.countTransactions(id)) > 0) {
        throw ApiError.conflict('Category still has transactions');
    }
    await repo.softDelete(id);
}
