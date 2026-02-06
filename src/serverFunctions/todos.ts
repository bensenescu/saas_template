import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/middleware/auth";
import { dbMiddleware } from "@/middleware/db";
import { TodoService } from "@/server/services/TodoService";
import {
  createTodoSchema,
  updateTodoSchema,
  deleteTodoSchema,
} from "@/types/schemas/todos";

export const getAllTodos = createServerFn()
  .middleware([dbMiddleware, authMiddleware])
  .handler(async ({ context }) => {
    return TodoService.getAll(context.userId);
  });

export const createTodo = createServerFn()
  .middleware([dbMiddleware, authMiddleware])
  .inputValidator((data: unknown) => createTodoSchema.parse(data))
  .handler(async ({ data, context }) => {
    return TodoService.create(context.userId, data);
  });

export const updateTodo = createServerFn()
  .middleware([dbMiddleware, authMiddleware])
  .inputValidator((data: unknown) => updateTodoSchema.parse(data))
  .handler(async ({ data, context }) => {
    return TodoService.update(context.userId, data);
  });

export const deleteTodo = createServerFn()
  .middleware([dbMiddleware, authMiddleware])
  .inputValidator((data: unknown) => deleteTodoSchema.parse(data))
  .handler(async ({ data, context }) => {
    return TodoService.delete(context.userId, data);
  });
