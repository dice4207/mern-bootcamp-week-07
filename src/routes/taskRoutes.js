import { Router } from 'express';
import { createTask, listTasks, updateTask, deleteTask } from '../controllers/taskController.js';

const router = Router();
router.get('/', listTasks);
router.post('/', createTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);
export default router;
