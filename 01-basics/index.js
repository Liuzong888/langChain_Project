/**
 * 📌 模块一：Node.js 基础概念
 *
 * 知识点：
 *  - 全局对象（global, process, console）
 *  - __dirname / __filename
 *  - 定时器（setTimeout / setInterval / setImmediate）
 *  - process 常用属性和方法
 */

// ─────────────────────────────────────────────
// 1. 全局对象
// ─────────────────────────────────────────────
// Node.js 中没有浏览器的 window，全局对象是 global
// 但最佳实践是不要往 global 上挂载变量

console.log('=== 1. 全局对象 ===');
console.log('当前文件路径:', __filename);   // 当前文件的完整路径
console.log('当前目录路径:', __dirname);    // 当前文件所在目录

// ─────────────────────────────────────────────
// 2. process 对象 —— 进程信息与控制
// ─────────────────────────────────────────────
console.log('\n=== 2. process 对象 ===');
console.log('Node.js 版本:', process.version);
console.log('操作系统平台:', process.platform);         // 'linux' / 'win32' / 'darwin'
console.log('CPU 架构:', process.arch);                 // 'x64' / 'arm64'
console.log('进程 PID:', process.pid);
console.log('当前工作目录:', process.cwd());            // current working directory

// process.env 读取环境变量（生产中常用于区分开发/生产环境）
const nodeEnv = process.env.NODE_ENV || 'development';
console.log('运行环境:', nodeEnv);

// process.argv：命令行参数数组
// argv[0] = node 可执行文件路径
// argv[1] = 当前脚本路径
// argv[2+] = 用户传入的参数
console.log('命令行参数:', process.argv.slice(2)); // 取用户参数部分

// ─────────────────────────────────────────────
// 3. 定时器
// ─────────────────────────────────────────────
console.log('\n=== 3. 定时器（观察执行顺序）===');

// setTimeout：延迟执行（宏任务）
setTimeout(() => {
  console.log('[setTimeout]  延迟 0ms 执行');
}, 0);

// setImmediate：在 I/O 事件回调之后、setTimeout 之前执行
setImmediate(() => {
  console.log('[setImmediate] I/O 阶段之后执行');
});

// Promise.then：微任务，比宏任务更早执行
Promise.resolve().then(() => {
  console.log('[Promise.then] 微任务，最先执行');
});

// process.nextTick：比 Promise.then 还早，也是微任务
process.nextTick(() => {
  console.log('[nextTick]    最高优先级的微任务');
});

console.log('[同步代码]    同步代码总是最先执行');

// 💡 预期执行顺序：
//   同步代码 → nextTick → Promise.then → setImmediate / setTimeout

// ─────────────────────────────────────────────
// 4. 内存信息
// ─────────────────────────────────────────────
setTimeout(() => {
  console.log('\n=== 4. 内存信息 ===');
  const mem = process.memoryUsage();
  // rss: 进程占用的总内存
  // heapUsed: JavaScript 对象实际使用的堆内存
  console.log(`堆内存已用: ${(mem.heapUsed / 1024 / 1024).toFixed(2)} MB`);
  console.log(`堆内存总量: ${(mem.heapTotal / 1024 / 1024).toFixed(2)} MB`);

  // 监听进程退出
  process.on('exit', (code) => {
    // 注意：exit 回调中只能执行同步代码
    console.log(`\n进程即将退出，退出码: ${code}`);
  });
}, 100);
