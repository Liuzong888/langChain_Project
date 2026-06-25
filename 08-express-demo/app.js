/**
 * 📌 模块八：Express 框架入门
 *
 * Express 是 Node.js 最流行的 Web 框架，封装了原生 http 模块。
 *
 * 知识点：
 *  - 路由（Router）
 *  - 中间件（Middleware）机制
 *  - 请求参数（query / params / body）
 *  - 错误处理中间件
 *  - RESTful API 设计
 *
 * 启动: npm install && node app.js
 */

const express = require('express');

const app = express();
const PORT = 3001;

// ─────────────────────────────────────────────
// 内置中间件
// ─────────────────────────────────────────────

// 解析 JSON 请求体（替代手动 readBody）
app.use(express.json());

// 解析 URL 编码的表单数据
app.use(express.urlencoded({ extended: true }));

// ─────────────────────────────────────────────
// 自定义中间件
// 中间件本质是：(req, res, next) => void
// 调用 next() 才会进入下一个中间件或路由
// ─────────────────────────────────────────────

// 1. 请求日志中间件（全局应用）
app.use((req, res, next) => {
  const start = Date.now();

  // 监听响应完成事件，记录耗时
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusColor = res.statusCode >= 400 ? '❌' : '✅';
    console.log(`${statusColor} ${req.method.padEnd(6)} ${req.path.padEnd(30)} ${res.statusCode} (${duration}ms)`);
  });

  next(); // 放行，继续处理
});

// 2. 请求限速中间件（简单版）
const requestCounts = new Map();

function rateLimiter(maxReq = 10, windowMs = 60000) {
  return (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;

    // 清理旧记录
    const timestamps = (requestCounts.get(ip) || []).filter(t => t > windowStart);
    timestamps.push(now);
    requestCounts.set(ip, timestamps);

    if (timestamps.length > maxReq) {
      return res.status(429).json({
        code: 429,
        message: `请求过于频繁，每分钟最多 ${maxReq} 次`
      });
    }

    next();
  };
}

app.use(rateLimiter(100)); // 每 IP 每分钟最多 100 次

// ─────────────────────────────────────────────
// 模拟数据库
// ─────────────────────────────────────────────
let products = [
  { id: 1, name: 'MacBook Pro', price: 14999, category: '电脑', stock: 50 },
  { id: 2, name: 'iPhone 16',   price: 5999,  category: '手机', stock: 200 },
  { id: 3, name: 'AirPods Pro', price: 1799,  category: '耳机', stock: 300 },
];
let nextProductId = 4;

// ─────────────────────────────────────────────
// 路由模块化（Express Router）
// ─────────────────────────────────────────────
const productRouter = express.Router();

// GET /api/products?category=手机&minPrice=1000
productRouter.get('/', (req, res) => {
  let result = [...products];

  // 支持多种查询参数过滤
  const { category, minPrice, maxPrice, keyword } = req.query;

  if (category) result = result.filter(p => p.category === category);
  if (minPrice) result = result.filter(p => p.price >= Number(minPrice));
  if (maxPrice) result = result.filter(p => p.price <= Number(maxPrice));
  if (keyword)  result = result.filter(p => p.name.includes(keyword));

  res.json({
    code: 0,
    data: result,
    total: result.length
  });
});

// GET /api/products/:id
productRouter.get('/:id', (req, res) => {
  // req.params.id 是字符串，需要转换
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) {
    // 使用 next(err) 传给错误中间件，或直接响应
    return res.status(404).json({ code: 404, message: `商品 ${id} 不存在` });
  }

  res.json({ code: 0, data: product });
});

// POST /api/products（创建商品）
productRouter.post('/', (req, res) => {
  const { name, price, category, stock = 0 } = req.body;

  // 参数校验
  if (!name || !price || !category) {
    return res.status(400).json({
      code: 400,
      message: 'name、price、category 为必填项'
    });
  }

  if (typeof price !== 'number' || price <= 0) {
    return res.status(400).json({ code: 400, message: 'price 必须是正数' });
  }

  const newProduct = { id: nextProductId++, name, price, category, stock };
  products.push(newProduct);

  res.status(201).json({ code: 0, data: newProduct, message: '商品创建成功' });
});

// PUT /api/products/:id（全量更新）
productRouter.put('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ code: 404, message: '商品不存在' });
  }

  // 保留 id，用新数据替换
  products[index] = { ...req.body, id };

  res.json({ code: 0, data: products[index], message: '更新成功' });
});

// DELETE /api/products/:id
productRouter.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const before = products.length;
  products = products.filter(p => p.id !== id);

  if (products.length === before) {
    return res.status(404).json({ code: 404, message: '商品不存在' });
  }

  res.json({ code: 0, message: `商品 ${id} 已删除` });
});

// 挂载路由（所有 /api/products 请求都走 productRouter）
app.use('/api/products', productRouter);

// ─────────────────────────────────────────────
// 首页路由
// ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    name: 'Express 学习项目 API',
    version: '1.0.0',
    endpoints: {
      '商品列表': 'GET  /api/products',
      '商品详情': 'GET  /api/products/:id',
      '创建商品': 'POST /api/products',
      '更新商品': 'PUT  /api/products/:id',
      '删除商品': 'DELETE /api/products/:id'
    }
  });
});

// ─────────────────────────────────────────────
// 错误处理中间件
// 注意：必须有 4 个参数 (err, req, res, next)，Express 才识别为错误中间件
// ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('服务器错误:', err.stack);
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    detail: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 兜底（放在所有路由之后）
app.use((req, res) => {
  res.status(404).json({ code: 404, message: `接口 ${req.method} ${req.path} 不存在` });
});

// ─────────────────────────────────────────────
// 启动
// ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Express 服务器已启动`);
  console.log(`   本地地址: http://localhost:${PORT}`);
  console.log(`   API 文档: http://localhost:${PORT}/\n`);
});

module.exports = app; // 导出供测试使用
