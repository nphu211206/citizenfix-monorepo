
import { Router } from 'express';
import { seedData, getUsers, createUser, updateUser, deleteUser, assignReportsToOrg } from '../controllers/adminController';

const router = Router();

// Seed Data
router.post('/seed', seedData);

// User Management
router.get('/users', getUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Report Assignment
router.post('/assign-reports', assignReportsToOrg);

export default router;
