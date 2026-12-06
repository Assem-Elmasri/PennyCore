import { Router } from 'express';
import { asyncHandler } from './utils/asyncHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
// import usersRoutes from './modules/users/users.routes.js';
// import categoriesRoutes from './modules/categories/categories.routes.js';
// import transactionsRoutes from './modules/transactions/transactions.routes.js';
// import budgetsRoutes from './modules/budgets/budgets.routes.js';
// import reportsRoutes from './modules/reports/reports.routes.js';


const router = Router();

router.get('/health', asyncHandler((req, res) => {
    res.json({
            status: 'ok',
            uptime: process.uptime(),
            timestamp: Date.now(),
            cpuUsage: process.cpuUsage(),
            memoryUsage: process.memoryUsage() 
        });
}));



router.use('/auth', authRoutes);
// router.use('/users', usersRoutes);
// router.use('/categories', categoriesRoutes);
// router.use('/transactions', transactionsRoutes);
// router.use('/budgets', budgetsRoutes);
// router.use('/reports', reportsRoutes);
export default router;
