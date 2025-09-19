import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { authMiddleware } from '../../middleware/auth.middleware';
import { PostController } from './post.controller';

const router: Router = Router();

// Validation rules
const createPostValidation = [
  body('title')
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be 1-200 characters'),
  body('content')
    .isLength({ min: 1 })
    .withMessage('Content is required'),
  body('slug')
    .isLength({ min: 1, max: 100 })
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug must be 1-100 characters and contain only lowercase letters, numbers, and hyphens'),
  body('published')
    .optional()
    .isBoolean()
    .withMessage('Published must be a boolean'),
  body('featured')
    .optional()
    .isBoolean()
    .withMessage('Featured must be a boolean'),
  body('categoryIds')
    .optional()
    .isArray()
    .withMessage('Category IDs must be an array'),
  body('categoryIds.*')
    .optional()
    .isUUID()
    .withMessage('Each category ID must be a valid UUID'),
  body('tagIds')
    .optional()
    .isArray()
    .withMessage('Tag IDs must be an array'),
  body('tagIds.*')
    .optional()
    .isUUID()
    .withMessage('Each tag ID must be a valid UUID'),
];

const updatePostValidation = [
  body('title')
    .optional()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be 1-200 characters'),
  body('content')
    .optional()
    .isLength({ min: 1 })
    .withMessage('Content is required'),
  body('slug')
    .optional()
    .isLength({ min: 1, max: 100 })
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug must be 1-100 characters and contain only lowercase letters, numbers, and hyphens'),
  body('published')
    .optional()
    .isBoolean()
    .withMessage('Published must be a boolean'),
  body('featured')
    .optional()
    .isBoolean()
    .withMessage('Featured must be a boolean'),
  body('categoryIds')
    .optional()
    .isArray()
    .withMessage('Category IDs must be an array'),
  body('categoryIds.*')
    .optional()
    .isUUID()
    .withMessage('Each category ID must be a valid UUID'),
  body('tagIds')
    .optional()
    .isArray()
    .withMessage('Tag IDs must be an array'),
  body('tagIds.*')
    .optional()
    .isUUID()
    .withMessage('Each tag ID must be a valid UUID'),
];

const postIdValidation = [
  param('id')
    .isUUID()
    .withMessage('Invalid post ID format'),
];

const slugValidation = [
  param('slug')
    .isLength({ min: 1, max: 100 })
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Invalid slug format'),
];

const authorIdValidation = [
  param('authorId')
    .isUUID()
    .withMessage('Invalid author ID format'),
];

const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search term must be 1-100 characters'),
  query('category')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Category slug must be 1-50 characters'),
  query('tag')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Tag slug must be 1-50 characters'),
  query('author')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Author search term must be 1-50 characters'),
  query('published')
    .optional()
    .isBoolean()
    .withMessage('Published must be a boolean'),
  query('featured')
    .optional()
    .isBoolean()
    .withMessage('Featured must be a boolean'),
];

const limitValidation = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Limit must be between 1 and 20'),
];

// Public routes
router.get('/posts', paginationValidation, PostController.getPosts);
router.get('/posts/featured', limitValidation, PostController.getFeaturedPosts);
router.get('/posts/:id', postIdValidation, PostController.getPostById);
router.get('/posts/slug/:slug', slugValidation, PostController.getPostBySlug);
router.get('/posts/author/:authorId', authorIdValidation, paginationValidation, PostController.getPostsByAuthor);

// Protected routes (require authentication)
router.post('/posts', authMiddleware, createPostValidation, PostController.createPost);
router.put('/posts/:id', authMiddleware, postIdValidation, updatePostValidation, PostController.updatePost);
router.delete('/posts/:id', authMiddleware, postIdValidation, PostController.deletePost);

export { router as postRoutes };
