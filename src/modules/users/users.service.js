import { ApiError } from '../../utils/ApiError.js';
import * as repo from './users.repository.js';

export async function getMe(id) {
    const user = await repo.findById(id);
    if (!user) throw ApiError.notFound('User not found');
    return user;
}
export const updateMe = (id, data) => repo.update(id, data);
