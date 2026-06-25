/**
 * 📌 模块五：原生 HTTP 服务器
 *
 * 知识点：
 *  - http.createServer()
 *  - 请求（IncomingMessage）与响应（ServerResponse）对象
 *  - 路由手动实现
 *  - 解析请求体（POST JSON）
 *  - 设置状态码、响应头
 *
 * 启动方式：node 05-http/server.js
 * 测试接口：
 *  GET  http://localhost:3000/
 *  GET  http://localhost:3000/api/users
 *  POST http://localhost:3000/api/users  Body: {"name":"张三"}
 *  GET  http://localhost:3000/api/users/1
 */

const http = require('http');
const url = require('url');   // URL 解析（旧 API，新项目推荐用 new URL()）

const PORT = 3000;

// ─────────────────────────────────────────────
// 模拟内存数据库
// ─────────────────────────────────────────────
let users = [
  { id: 1, name: '张三', email: 'zhangsan@example.com' },
  { id: 2, name: '李四', email: 'lisi@example.com' }
];
let nextId = 3;

// ─────────────────────────────────────────────
// 工具函数
// ─────────────────────────────────────────────

/**
 * 读取请求体（流式读取）
 */
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];

    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf-8');
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(new Error('请求体不是有效 JSON'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * 发送 JSON 响应
 */
function sendJSON(res, statusCode, data) {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': '*',  // 允许跨域
    'X-Powered-By': 'Node.js'           // 自定义响应头
  });
  res.end(body);
}

// ─────────────────────────────────────────────
// 路由处理器
// ─────────────────────────────────────────────

const routes = {
  // GET /  → 首页
  'GET /': (req, res) => {
    sendJSON(res, 200, {
      message: '欢迎使用 Node.js 原生 HTTP 服务！',
      endpoints: [
        'GET  /api/users',
        'GET  /api/users/:id',
        'POST /api/users'
      ]
    });
  },

  // GET /api/users  → 获取所有用户
  'GET /api/users': (req, res) => {
    // 支持查询参数过滤：/api/users?name=张三
    const { query } = url.parse(req.url, true);
    let result = users;

    if (query.name) {
      result = users.filter(u => u.name.includes(query.name));
    }

    sendJSON(res, 200, { code: 0, data: result, total: result.length });
  },

  // POST /api/users  → 创建用户
  'POST /api/users': async (req, res) => {
    try {
      const body = await readBody(req);

      if (!body.name) {
        return sendJSON(res, 400, { code: 1, message: 'name 字段不能为空' });
      }

      const newUser = {
        id: nextId++,
        name: body.name,
        email: body.email || '',
        createdAt: new Date().toISOString()
      };

      users.push(newUser);

      // 201 Created：资源创建成功
      sendJSON(res, 201, { code: 0, data: newUser, message: '用户创建成功' });
    } catch (err) {
      sendJSON(res, 400, { code: 1, message: err.message });
    }
  }
};

// ─────────────────────────────────────────────
// 创建 HTTP 服务器
// ─────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  const startTime = Date.now();

  // 解析路径（去掉查询参数）
  const pathname = url.parse(req.url).pathname;
  const method = req.method.toUpperCase();

  // 日志
  console.log(`→ ${method} ${pathname}`);

  // 检查精确路由
  const routeKey = `${method} ${pathname}`;

  // 检查动态路由：/api/users/:id
  const userDetailMatch = pathname.match(/^\/api\/users\/(\d+)$/);

  if (routes[routeKey]) {
    // 精确匹配
    await routes[routeKey](req, res);

  } else if (method === 'GET' && userDetailMatch) {
    // 动态路由 GET /api/users/:id
    const id = parseInt(userDetailMatch[1]);
    const user = users.find(u => u.id === id);

    if (user) {
      sendJSON(res, 200, { code: 0, data: user });
    } else {
      sendJSON(res, 404, { code: 1, message: `用户 ${id} 不存在` });
    }

  } else {
    // 404
    sendJSON(res, 404, { code: 1, message: `路由 ${method} ${pathname} 未找到` });
  }

  // 响应时间日志
  console.log(`← ${res.statusCode} (${Date.now() - startTime}ms)`);
});

// ─────────────────────────────────────────────
// 启动服务器
// ─────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n🚀 HTTP 服务器已启动`);
  console.log(`   本地地址: http://localhost:${PORT}`);
  console.log(`   按 Ctrl+C 停止服务\n`);
});

// 优雅关闭：捕获进程退出信号
process.on('SIGINT', () => {
  console.log('\n正在关闭服务器...');
  server.close(() => {
    console.log('✅ 服务器已安全关闭');
    process.exit(0);
  });
});
