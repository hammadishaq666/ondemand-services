import { Request, Response, NextFunction } from 'express';
import * as categoryService from '../services/categoryService';
import { sendSuccess } from '../utils/response';

export async function listCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await categoryService.listCategories();
    sendSuccess(res, categories, 'OK');
  } catch (err) {
    next(err);
  }
}
