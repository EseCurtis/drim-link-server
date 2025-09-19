import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { CreatePostData, PostService, UpdatePostData } from './post.service';

export class PostController {
  /**
   * Create a new post
   */
  static async createPost(req: Request, res: Response): Promise<void> {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
        return;
      }

      const userId = (req as any).user?.userId;
      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
        return;
      }

      const postData: CreatePostData = {
        ...req.body,
        authorId: userId,
      };

      const post = await PostService.createPost(postData);

      res.status(201).json({
        success: true,
        message: 'Post created successfully',
        data: { post },
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create post',
      });
    }
  }

  /**
   * Get post by ID
   */
  static async getPostById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const post = await PostService.getPostById(id);

      if (!post) {
        res.status(404).json({
          success: false,
          message: 'Post not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: { post },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get post',
      });
    }
  }

  /**
   * Get post by slug
   */
  static async getPostBySlug(req: Request, res: Response): Promise<void> {
    try {
      const { slug } = req.params;
      const post = await PostService.getPostBySlug(slug);

      if (!post) {
        res.status(404).json({
          success: false,
          message: 'Post not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: { post },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get post',
      });
    }
  }

  /**
   * Update post
   */
  static async updatePost(req: Request, res: Response): Promise<void> {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
        return;
      }

      const { id } = req.params;
      const userId = (req as any).user?.userId;
      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
        return;
      }

      const updateData: UpdatePostData = req.body;
      const post = await PostService.updatePost(id, updateData, userId);

      res.status(200).json({
        success: true,
        message: 'Post updated successfully',
        data: { post },
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update post',
      });
    }
  }

  /**
   * Delete post
   */
  static async deletePost(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.userId;
      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
        return;
      }

      await PostService.deletePost(id, userId);

      res.status(200).json({
        success: true,
        message: 'Post deleted successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to delete post',
      });
    }
  }

  /**
   * Get posts with pagination and filters
   */
  static async getPosts(req: Request, res: Response): Promise<void> {
    try {
      const {
        page = '1',
        limit = '10',
        search = '',
        category,
        tag,
        author,
        published,
        featured,
      } = req.query;

      const result = await PostService.getPosts({
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        search: search as string,
        category: category as string,
        tag: tag as string,
        author: author as string,
        published: published === 'true' ? true : published === 'false' ? false : undefined,
        featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get posts',
      });
    }
  }

  /**
   * Get featured posts
   */
  static async getFeaturedPosts(req: Request, res: Response): Promise<void> {
    try {
      const { limit = '5' } = req.query;
      const posts = await PostService.getFeaturedPosts(parseInt(limit as string));

      res.status(200).json({
        success: true,
        data: { posts },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get featured posts',
      });
    }
  }

  /**
   * Get posts by author
   */
  static async getPostsByAuthor(req: Request, res: Response): Promise<void> {
    try {
      const { authorId } = req.params;
      const {
        page = '1',
        limit = '10',
        search = '',
        published,
        featured,
      } = req.query;

      const result = await PostService.getPostsByAuthor(authorId, {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        search: search as string,
        published: published === 'true' ? true : published === 'false' ? false : undefined,
        featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get posts by author',
      });
    }
  }
}

