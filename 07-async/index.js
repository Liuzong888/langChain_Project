/**
 * 📌 模块七：异步编程演进
 *
 * Node.js 异步编程的三个阶段：
 *  1. 回调函数（Callback）—— 最原始，容易"回调地狱"
 *  2. Promise              —— 链式调用，解决嵌套问题
 *  3. async / await        —— 语法糖，让异步代码像同步一样可读
 *
 * 知识点：
 *  - 回调地狱（Callback Hell）与解决方案
 *  - Promise 链、Promise.all、Promise.race、Promise.allSettled
 *  - async/await 错误处理
 *  - 并发控制（限制同时执行的异步任务数）
 */

// ─────────────────────────────────────────────
// 模拟异步操作（返回 Promise）
// ─────────────────────────────────────────────
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id <= 0) {
        reject(new Error(`无效的用户 ID: ${id}`));
        return;
      }
      resolve({ id, name: `用户${id}`, score: Math.floor(Math.random() * 100) });
    }, 50 + Math.random() * 100);
  });
}

function fetchOrders(userId) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([
        { orderId: `ORD-${userId}-001`, amount: 299 },
        { orderId: `ORD-${userId}-002`, amount: 599 }
      ]);
    }, 50);
  });
}

// ─────────────────────────────────────────────
// 1. 回调地狱示例（反面教材）
// ─────────────────────────────────────────────
console.log('=== 1. 回调地狱（Callback Hell）—— 反面示例 ===');

function callbackHellExample() {
  // 模拟：获取用户 → 获取订单 → 处理订单 —— 层层嵌套，难以维护
  setTimeout(() => {
    const user = { id: 1, name: '张三' };
    console.log('获取用户:', user.name);

    setTimeout(() => {
      const orders = ['订单A', '订单B'];
      console.log('获取订单:', orders.join(', '));

      setTimeout(() => {
        console.log('处理完成（嵌套了 3 层，更多层会更糟糕...）');
        // 错误处理也很困难，每一层都要写 if(err)
      }, 30);
    }, 30);
  }, 30);
}

callbackHellExample();

// ─────────────────────────────────────────────
// 2. Promise 链式调用（改进版）
// ─────────────────────────────────────────────
setTimeout(() => {
  console.log('\n=== 2. Promise 链式调用 ===');

  fetchUser(1)
    .then(user => {
      console.log(`获取用户: ${user.name} (score: ${user.score})`);
      return fetchOrders(user.id);  // 返回新 Promise，继续链式
    })
    .then(orders => {
      console.log(`获取到 ${orders.length} 个订单:`);
      orders.forEach(o => console.log(`  - ${o.orderId}: ¥${o.amount}`));
    })
    .catch(err => {
      // 统一错误处理，不再需要每层写 if(err)
      console.error('❌ Promise 错误:', err.message);
    });

}, 200);

// ─────────────────────────────────────────────
// 3. async/await（最推荐）
// ─────────────────────────────────────────────
setTimeout(async () => {
  console.log('\n=== 3. async/await ===');

  try {
    // 顺序执行（串行）
    const user = await fetchUser(2);
    console.log(`获取用户: ${user.name}`);

    const orders = await fetchOrders(user.id);
    console.log(`获取订单: ${orders.length} 个`);

  } catch (err) {
    console.error('❌ 错误:', err.message);
  }

}, 400);

// ─────────────────────────────────────────────
// 4. Promise.all —— 并行执行多个异步任务
// ─────────────────────────────────────────────
setTimeout(async () => {
  console.log('\n=== 4. Promise.all（并行获取多个用户）===');

  const start = Date.now();

  // 同时发起 3 个请求，等所有都完成
  // 比串行快 ~3 倍
  const [u1, u2, u3] = await Promise.all([
    fetchUser(1),
    fetchUser(2),
    fetchUser(3)
  ]);

  console.log(`并行获取 3 个用户，耗时 ${Date.now() - start}ms`);
  console.log(`  用户: ${[u1, u2, u3].map(u => u.name).join(', ')}`);

  // ⚠️ 注意：Promise.all 中任意一个 reject，整体就 reject
}, 600);

// ─────────────────────────────────────────────
// 5. Promise.allSettled —— 不管成功失败都收集结果
// ─────────────────────────────────────────────
setTimeout(async () => {
  console.log('\n=== 5. Promise.allSettled（容错并行）===');

  const results = await Promise.allSettled([
    fetchUser(1),    // 成功
    fetchUser(-1),   // 失败（无效 ID）
    fetchUser(3),    // 成功
  ]);

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      console.log(`  请求 ${index + 1} ✅ 成功:`, result.value.name);
    } else {
      console.log(`  请求 ${index + 1} ❌ 失败:`, result.reason.message);
    }
  });

}, 800);

// ─────────────────────────────────────────────
// 6. Promise.race —— 竞速，最先完成的获胜
// ─────────────────────────────────────────────
setTimeout(async () => {
  console.log('\n=== 6. Promise.race（超时控制）===');

  // 实战场景：给 API 请求设置超时
  function withTimeout(promise, ms) {
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`操作超时（${ms}ms）`)), ms)
    );
    return Promise.race([promise, timeout]);
  }

  try {
    // fetchUser 需要 50-150ms，超时设为 200ms，应该成功
    const user = await withTimeout(fetchUser(1), 200);
    console.log('  在超时前获取到用户:', user.name);

    // 超时设为 10ms，应该超时
    await withTimeout(fetchUser(2), 10);
  } catch (err) {
    console.log('  捕获到错误:', err.message);
  }

}, 1000);

// ─────────────────────────────────────────────
// 7. 并发控制（限制同时并发数）
// ─────────────────────────────────────────────
setTimeout(async () => {
  console.log('\n=== 7. 并发控制（每次最多 2 个并发）===');

  /**
   * 限制并发执行数量的工具函数
   * @param {Array} items - 要处理的数据列表
   * @param {Function} task - 异步任务函数
   * @param {number} concurrency - 最大并发数
   */
  async function pLimit(items, task, concurrency) {
    const results = [];
    let index = 0;

    // 创建 concurrency 个工作协程
    async function worker() {
      while (index < items.length) {
        const i = index++;
        results[i] = await task(items[i]);
      }
    }

    // 启动 concurrency 个协程并等待全部完成
    await Promise.all(
      Array.from({ length: Math.min(concurrency, items.length) }, worker)
    );

    return results;
  }

  const userIds = [1, 2, 3, 4, 5];
  const start = Date.now();

  const users = await pLimit(userIds, fetchUser, 2); // 最多同时 2 个

  console.log(`  处理 ${userIds.length} 个用户（并发=2），耗时 ${Date.now() - start}ms`);
  console.log('  结果:', users.map(u => u.name).join(', '));

}, 1200);
