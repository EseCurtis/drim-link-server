import { Post, Prisma, User } from '@prisma/client';
import { prisma } from '../../lib/prisma';

export interface CreatePostData {
  title: string;
  content: string;
  slug: string;
  published?: boolean;
  featured?: boolean;
  authorId: string;
  categoryIds?: string[];
  tagIds?: string[];
}

export interface UpdatePostData {
  title?: string;
  content?: string;
  slug?: string;
  published?: boolean;
  featured?: boolean;
  categoryIds?: string[];
  tagIds?: string[];
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  tag?: string;
  author?: string;
  published?: boolean;
  featured?: boolean;
}

export interface PostListResult {
  posts: PostWithDetails[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PostWithDetails extends Post {
  author: Pick<User, 'id' | 'username' | 'firstName' | 'lastName' | 'avatar'>;
  categories: Array<{ id: string; name: string; slug: string }>;
  tags: Array<{ id: string; name: string; slug: string }>;
  _count: {
    comments: number;
    likes: number;
  };
}

export class PostService {
  /**
   * Create a new post
   */
  static async createPost(postData: CreatePostData): Promise<PostWithDetails> {
    // Check if slug already exists
    const existingPost = await prisma.post.findUnique({
      where: { slug: postData.slug },
    });

    if (existingPost) {
      throw new Error('A post with this slug already exists');
    }

    // Create post with categories and tags
    const post = await prisma.post.create({
      data: {
        title: postData.title,
        content: postData.content,
        slug: postData.slug,
        published: postData.published || false,
        featured: postData.featured || false,
        authorId: postData.authorId,
        categories: postData.categoryIds ? {
          create: postData.categoryIds.map(categoryId => ({
            categoryId,
          })),
        } : undefined,
        tags: postData.tagIds ? {
          create: postData.tagIds.map(tagId => ({
            tagId,
          })),
        } : undefined,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        categories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    });

    // Transform the result to match our interface
    return this.transformPost(post);
  }

  /**
   * Get post by ID
   */
  static async getPostById(id: string): Promise<PostWithDetails | null> {
    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        categories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    });

    return post ? this.transformPost(post) : null;
  }

  /**
   * Get post by slug
   */
  static async getPostBySlug(slug: string): Promise<PostWithDetails | null> {
    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        categories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    });

    if (post) {
      // Increment view count
      await prisma.post.update({
        where: { id: post.id },
        data: { viewCount: { increment: 1 } },
      });
    }

    return post ? this.transformPost(post) : null;
  }

  /**
   * Update post
   */
  static async updatePost(id: string, updateData: UpdatePostData, userId: string): Promise<PostWithDetails> {
    // Check if post exists and user owns it
    const existingPost = await prisma.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      throw new Error('Post not found');
    }

    if (existingPost.authorId !== userId) {
      throw new Error('You can only update your own posts');
    }

    // Check if new slug conflicts with existing posts
    if (updateData.slug && updateData.slug !== existingPost.slug) {
      const slugConflict = await prisma.post.findUnique({
        where: { slug: updateData.slug },
      });

      if (slugConflict) {
        throw new Error('A post with this slug already exists');
      }
    }

    // Update post
    const post = await prisma.post.update({
      where: { id },
      data: {
        title: updateData.title,
        content: updateData.content,
        slug: updateData.slug,
        published: updateData.published,
        featured: updateData.featured,
        // Update categories if provided
        ...(updateData.categoryIds && {
          categories: {
            deleteMany: {},
            create: updateData.categoryIds.map(categoryId => ({
              categoryId,
            })),
          },
        }),
        // Update tags if provided
        ...(updateData.tagIds && {
          tags: {
            deleteMany: {},
            create: updateData.tagIds.map(tagId => ({
              tagId,
            })),
          },
        }),
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        categories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    });

    return this.transformPost(post);
  }

  /**
   * Delete post
   */
  static async deletePost(id: string, userId: string): Promise<void> {
    // Check if post exists and user owns it
    const existingPost = await prisma.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      throw new Error('Post not found');
    }

    if (existingPost.authorId !== userId) {
      throw new Error('You can only delete your own posts');
    }

    await prisma.post.delete({
      where: { id },
    });
  }

  /**
   * Get posts with pagination and filters
   */
  static async getPosts(options: PaginationOptions = {}): Promise<PostListResult> {
    const {
      page = 1,
      limit = 10,
      search = '',
      category,
      tag,
      author,
      published,
      featured,
    } = options;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.PostWhereInput = {};

    if (published !== undefined) {
      where.published = published;
    }

    if (featured !== undefined) {
      where.featured = featured;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (author) {
      where.author = {
        OR: [
          { username: { contains: author, mode: 'insensitive' } },
          { firstName: { contains: author, mode: 'insensitive' } },
          { lastName: { contains: author, mode: 'insensitive' } },
        ],
      };
    }

    if (category) {
      where.categories = {
        some: {
          category: {
            slug: category,
          },
        },
      };
    }

    if (tag) {
      where.tags = {
        some: {
          tag: {
            slug: tag,
          },
        },
      };
    }

    // Get posts and total count
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { featured: 'desc' },
          { createdAt: 'desc' },
        ],
        include: {
          author: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          categories: {
            include: {
              category: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
          tags: {
            include: {
              tag: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
          _count: {
            select: {
              comments: true,
              likes: true,
            },
          },
        },
      }),
      prisma.post.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      posts: posts.map((post: any) => this.transformPost(post)),
      total,
      page,
      limit,
      totalPages,
    };
  }

  /**
   * Get featured posts
   */
  static async getFeaturedPosts(limit: number = 5): Promise<PostWithDetails[]> {
    const posts = await prisma.post.findMany({
      where: {
        published: true,
        featured: true,
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        categories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    });

    return posts.map((post: any) => this.transformPost(post));
  }

  /**
   * Get posts by author
   */
  static async getPostsByAuthor(authorId: string, options: PaginationOptions = {}): Promise<PostListResult> {
    return this.getPosts({
      ...options,
      author: authorId,
    });
  }

  /**
   * Transform post data to match our interface
   */
  private static transformPost(post: any): PostWithDetails {
    return {
      ...post,
      categories: post.categories.map((pc: any) => pc.category),
      tags: post.tags.map((pt: any) => pt.tag),
    };
  }
}
