/**
 * 📌 模块二：CommonJS 模块系统
 *
 * 知识点：
 *  - require() 导入模块
 *  - module.exports / exports 导出
 *  - 模块缓存机制
 *  - 内置模块（path, os）
 */

// ─────────────────────────────────────────────
// 1. 导入自定义模块
// ─────────────────────────────────────────────
const MathUtils = require('./mathUtils');   // 导入对象
const Logger = require('./logger');         // 导入类

// ─────────────────────────────────────────────
// 2. 导入 Node.js 内置模块（无需安装）
// ─────────────────────────────────────────────
const path = require('path');  // 路径处理
const os = require('os');      // 操作系统信息

const log = new Logger('MODULES');

console.log('=== 1. 自定义模块使用 ===');
log.info(`3 + 5 = ${MathUtils.add(3, 5)}`);
log.info(`10 - 4 = ${MathUtils.subtract(10, 4)}`);
log.info(`[1,2,3,4,5] 的平均值 = ${MathUtils.average([1, 2, 3, 4, 5])}`);
log.info(`17 是质数？${MathUtils.isPrime(17)}`);
log.info(`20 是质数？${MathUtils.isPrime(20)}`);

// ─────────────────────────────────────────────
// 3. 内置模块 path —— 跨平台路径处理
// ─────────────────────────────────────────────
console.log('\n=== 2. path 模块 ===');
const filePath = '/users/demo/project/src/index.js';

console.log('文件名:', path.basename(filePath));           // index.js
console.log('扩展名:', path.extname(filePath));            // .js
console.log('所在目录:', path.dirname(filePath));          // /users/demo/project/src
console.log('拼接路径:', path.join('/users', 'demo', 'file.txt')); // 自动处理分隔符
console.log('解析为绝对路径:', path.resolve('config', 'app.json')); // 基于 cwd 解析

// path.parse 将路径解析为对象
const parsed = path.parse(filePath);
console.log('解析结果:', parsed);
// { root: '/', dir: '/users/demo/project/src', base: 'index.js', ext: '.js', name: 'index' }

// ─────────────────────────────────────────────
// 4. 内置模块 os —— 获取系统信息
// ─────────────────────────────────────────────
console.log('\n=== 3. os 模块 ===');
console.log('操作系统:', os.type());           // Linux / Windows_NT / Darwin
console.log('主机名:', os.hostname());
console.log('系统架构:', os.arch());
console.log('CPU 核心数:', os.cpus().length);
console.log(`总内存: ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(1)} GB`);
console.log(`可用内存: ${(os.freemem() / 1024 / 1024 / 1024).toFixed(1)} GB`);
console.log('用户家目录:', os.homedir());

// ─────────────────────────────────────────────
// 5. 模块缓存机制
// ─────────────────────────────────────────────
console.log('\n=== 4. 模块缓存 ===');
// 同一模块被 require 多次，只会执行一次，之后从缓存返回
const MathUtils2 = require('./mathUtils');
console.log('两次 require 返回同一对象？', MathUtils === MathUtils2); // true
// 💡 这意味着模块是单例的，可以安全地共享状态
