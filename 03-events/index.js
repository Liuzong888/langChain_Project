/**
 * 📌 模块三：事件驱动编程（EventEmitter）
 *
 * Node.js 的核心设计模式是"事件驱动 + 非阻塞 I/O"
 * EventEmitter 是所有能触发事件的对象的基类（如 http.Server, fs.ReadStream）
 *
 * 知识点：
 *  - on() / once() / emit() / off()
 *  - 继承 EventEmitter 构建自定义事件类
 *  - 错误事件处理
 *  - 实战案例：订单处理系统
 */

const EventEmitter = require('events');

// ─────────────────────────────────────────────
// 1. EventEmitter 基础用法
// ─────────────────────────────────────────────
console.log('=== 1. EventEmitter 基础 ===');

const emitter = new EventEmitter();

// on()：监听事件（可多次触发）
emitter.on('greet', (name) => {
  console.log(`你好，${name}！`);
});

// once()：只监听一次，触发后自动移除
emitter.once('welcome', (name) => {
  console.log(`欢迎首次加入，${name}！（只触发一次）`);
});

emitter.emit('greet', '张三');    // 触发
emitter.emit('greet', '李四');    // 再次触发

emitter.emit('welcome', '王五');  // 触发一次
emitter.emit('welcome', '赵六');  // 不会再触发

// ─────────────────────────────────────────────
// 2. 继承 EventEmitter —— 构建订单系统
// ─────────────────────────────────────────────
console.log('\n=== 2. 实战案例：订单处理系统 ===');

class OrderSystem extends EventEmitter {
  constructor() {
    super(); // 必须调用父类构造函数
    this.orders = [];
  }

  /**
   * 提交订单
   */
  createOrder(product, quantity, userId) {
    const order = {
      id: `ORD-${Date.now()}`,
      product,
      quantity,
      userId,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    this.orders.push(order);

    // 触发 'order:created' 事件，传递订单数据
    this.emit('order:created', order);

    return order;
  }

  /**
   * 支付订单
   */
  payOrder(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) {
      // 触发 error 事件（Node.js 约定：error 事件必须被监听，否则抛出异常）
      this.emit('error', new Error(`订单 ${orderId} 不存在`));
      return;
    }

    order.status = 'paid';
    this.emit('order:paid', order);
  }

  /**
   * 发货
   */
  shipOrder(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (order) {
      order.status = 'shipped';
      this.emit('order:shipped', order);
    }
  }
}

// 实例化订单系统
const shop = new OrderSystem();

// 注册各阶段监听器
shop.on('order:created', (order) => {
  console.log(`📦 新订单已创建: [${order.id}] ${order.product} x${order.quantity}`);
  // 模拟异步支付（延迟触发）
  setTimeout(() => shop.payOrder(order.id), 100);
});

shop.on('order:paid', (order) => {
  console.log(`💰 订单已支付: [${order.id}]`);
  setTimeout(() => shop.shipOrder(order.id), 100);
});

shop.on('order:shipped', (order) => {
  console.log(`🚚 订单已发货: [${order.id}] → 用户 ${order.userId}`);
});

// 必须监听 error 事件，否则 Node.js 会抛出未捕获异常
shop.on('error', (err) => {
  console.error(`❌ 系统错误: ${err.message}`);
});

// 模拟下单
shop.createOrder('MacBook Pro', 1, 'user-001');
shop.createOrder('iPhone 16', 2, 'user-002');

// 模拟错误场景
setTimeout(() => {
  shop.payOrder('不存在的订单ID');
}, 50);

// ─────────────────────────────────────────────
// 3. 查看监听器信息
// ─────────────────────────────────────────────
setTimeout(() => {
  console.log('\n=== 3. 监听器管理 ===');
  console.log('order:created 监听器数量:', shop.listenerCount('order:created'));
  console.log('所有事件名:', shop.eventNames());

  // 移除监听器（用于清理，防止内存泄漏）
  shop.removeAllListeners('order:shipped');
  console.log('移除 order:shipped 后，监听器列表:', shop.eventNames());
}, 500);
