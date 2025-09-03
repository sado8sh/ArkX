const Post = require('../models/post-model');

// @desc    Get all posts with pagination, search, and sorting
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, q, sort = 'createdAt', order = 'desc' } = req.query;

    // Build query
    const query = {};
    if (q) {
      query.$text = { $search: q };
    }

    // Build sort object
    const sortOrder = order === 'asc' ? 1 : -1;
    const sortObj = {};
    sortObj[sort] = sortOrder;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const posts = await Post.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .select('-__v');

    // Get total count for pagination
    const total = await Post.countDocuments(query);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      data: {
        posts,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalPosts: total,
          postsPerPage: limitNum,
          hasNextPage,
          hasPrevPage,
        },
      },
      error: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post by ID
// @route   GET /api/posts/:id
// @access  Public
const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).select('-__v');

    if (!post) {
      return res.status(404).json({
        data: null,
        error: {
          message: 'Post not found',
        },
      });
    }

    res.json({
      data: { post },
      error: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res, next) => {
  try {
    const { title, content, author, tags, pictureUrl } = req.body;

    const post = new Post({
      title,
      content,
      author,
      tags: tags || [],
      pictureUrl,
    });

    await post.save();

    res.status(201).json({
      data: { post },
      error: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = async (req, res, next) => {
  try {
    const { title, content, author, tags, pictureUrl } = req.body;

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        data: null,
        error: {
          message: 'Post not found',
        },
      });
    }

    // Update only provided fields
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (author !== undefined) post.author = author;
    if (tags !== undefined) post.tags = tags;
    if (pictureUrl !== undefined) post.pictureUrl = pictureUrl;

    await post.save();

    res.json({
      data: { post },
      error: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        data: null,
        error: {
          message: 'Post not found',
        },
      });
    }

    await Post.findByIdAndDelete(req.params.id);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
};
