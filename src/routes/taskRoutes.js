const express = require('express');
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { validateCreateTask, validateUpdateTask } = require('../middleware/validateTask');

const router = express.Router();

router
  .route('/')
  .post(validateCreateTask, createTask) // POST   /api/tasks
  .get(getAllTasks); // GET    /api/tasks (?completed=true&search=foo)

router
  .route('/:id')
  .get(getTaskById) // GET    /api/tasks/:id
  .put(validateUpdateTask, updateTask) // PUT    /api/tasks/:id
  .patch(validateUpdateTask, updateTask) // PATCH  /api/tasks/:id
  .delete(deleteTask); // DELETE /api/tasks/:id

module.exports = router;
