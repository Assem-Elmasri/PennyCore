export const ok = (data, meta) => ({ success: true, data, ...(meta && { meta }) });

export const paginationMeta = (page, limit, total) => ({
    page, limit, total, totalPages: Math.ceil(total / limit),
});
