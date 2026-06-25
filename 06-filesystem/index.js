/**
 * 📌 模块六：文件系统（fs 模块）
 *
 * 知识点：
 *  - 同步 vs 异步 API（Sync vs 回调）
 *  - Promise API（fs/promises）
 *  - 文件读写、创建、删除、重命名
 *  - 目录操作
 *  - 文件监听（watch）
 *  - 实战：简单 JSON 数据库
 */

const fs = require('fs');
const fsp = require('fs/promises');  // Promise 版本（Node.js 14+ 推荐）
const path = require('path');

const WORK_DIR = path.join(__dirname, 'workspace');

// ─────────────────────────────────────────────
// 主函数（使用 async/await 串联所有演示）
// ─────────────────────────────────────────────
async function main() {

  // ── 1. 创建目录 ──────────────────────────
  console.log('=== 1. 目录操作 ===');

  // recursive: true 表示父目录不存在时自动创建（类似 mkdir -p）
  await fsp.mkdir(path.join(WORK_DIR, 'sub'), { recursive: true });
  console.log('✅ 目录创建成功: workspace/sub/');

  // readdir：读取目录内容
  const files = await fsp.readdir(__dirname);
  console.log(`当前目录文件: ${files.join(', ')}`);

  // ── 2. 文件写入 ──────────────────────────
  console.log('\n=== 2. 文件写入 ===');

  const txtFile = path.join(WORK_DIR, 'demo.txt');

  // writeFile：写入（会覆盖已有内容）
  await fsp.writeFile(txtFile, '第一行内容\n第二行内容\n', 'utf-8');
  console.log('✅ writeFile 写入完成');

  // appendFile：追加内容（不覆盖）
  await fsp.appendFile(txtFile, '第三行（追加）\n', 'utf-8');
  console.log('✅ appendFile 追加完成');

  // ── 3. 文件读取 ──────────────────────────
  console.log('\n=== 3. 文件读取 ===');

  // 方式一：readFile（完整读入内存，适合小文件）
  const content = await fsp.readFile(txtFile, 'utf-8');
  console.log('文件内容:\n' + content);

  // 方式二：同步读取（阻塞，慎用于生产）
  const syncContent = fs.readFileSync(txtFile, 'utf-8');
  console.log('同步读取行数:', syncContent.split('\n').filter(Boolean).length);

  // ── 4. 文件信息（stat）───────────────────
  console.log('\n=== 4. 文件信息（stat）===');

  const stat = await fsp.stat(txtFile);
  console.log(`文件大小: ${stat.size} 字节`);
  console.log(`是文件？${stat.isFile()}`);
  console.log(`是目录？${stat.isDirectory()}`);
  console.log(`修改时间: ${stat.mtime.toLocaleString()}`);

  // ── 5. 文件重命名 / 移动 ─────────────────
  console.log('\n=== 5. 重命名 ===');
  const newPath = path.join(WORK_DIR, 'sub', 'renamed.txt');
  await fsp.rename(txtFile, newPath);
  console.log(`✅ 已重命名/移动到: ${newPath}`);

  // ── 6. 实战：JSON 文件数据库 ─────────────
  console.log('\n=== 6. 实战：JSON 数据库 ===');
  await jsonDbDemo();

  // ── 7. 清理 ──────────────────────────────
  console.log('\n=== 7. 清理演示文件 ===');
  await fsp.rm(WORK_DIR, { recursive: true, force: true });
  console.log('✅ workspace 目录已清理');
}

// ─────────────────────────────────────────────
// 实战案例：简单 JSON 数据库
// ─────────────────────────────────────────────
class JsonDB {
  constructor(filePath) {
    this.filePath = filePath;
  }

  // 读取所有数据
  async read() {
    try {
      const raw = await fsp.readFile(this.filePath, 'utf-8');
      return JSON.parse(raw);
    } catch {
      // 文件不存在时返回空对象
      return {};
    }
  }

  // 写入数据（格式化 JSON，便于人工查看）
  async write(data) {
    await fsp.writeFile(
      this.filePath,
      JSON.stringify(data, null, 2),
      'utf-8'
    );
  }

  // 获取集合（类似数据库表）
  async getCollection(name) {
    const db = await this.read();
    return db[name] || [];
  }

  // 插入记录
  async insert(collection, record) {
    const db = await this.read();
    if (!db[collection]) db[collection] = [];
    const item = { id: Date.now(), ...record };
    db[collection].push(item);
    await this.write(db);
    return item;
  }

  // 查找记录
  async findOne(collection, predicate) {
    const items = await this.getCollection(collection);
    return items.find(predicate) || null;
  }
}

async function jsonDbDemo() {
  const db = new JsonDB(path.join(WORK_DIR, 'db.json'));

  // 插入数据
  const user1 = await db.insert('users', { name: '张三', age: 25 });
  const user2 = await db.insert('users', { name: '李四', age: 30 });
  console.log('插入用户:', user1.name, user2.name);

  await db.insert('products', { name: 'Node.js 教程', price: 99 });

  // 查询
  const users = await db.getCollection('users');
  console.log(`用户列表 (${users.length}人):`, users.map(u => u.name).join(', '));

  const found = await db.findOne('users', u => u.age > 28);
  console.log('年龄 > 28 的用户:', found?.name);

  // 显示 JSON 文件内容
  const raw = await fsp.readFile(path.join(WORK_DIR, 'db.json'), 'utf-8');
  console.log('\ndb.json 内容:');
  console.log(raw);
}

// 运行
main().catch(err => {
  console.error('❌ 错误:', err.message);
  process.exit(1);
});
