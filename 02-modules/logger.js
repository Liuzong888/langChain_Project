/**
 * 📌 自定义模块：日志工具
 *
 * 演示：导出类（Class）的方式
 */

class Logger {
  /**
   * @param {string} prefix - 日志前缀标识
   */
  constructor(prefix = 'APP') {
    this.prefix = prefix;
  }

  // 获取当前时间字符串
  _timestamp() {
    return new Date().toISOString();
  }

  info(msg) {
    console.log(`[${this._timestamp()}] [${this.prefix}] ℹ️  ${msg}`);
  }

  warn(msg) {
    console.warn(`[${this._timestamp()}] [${this.prefix}] ⚠️  ${msg}`);
  }

  error(msg) {
    console.error(`[${this._timestamp()}] [${this.prefix}] ❌ ${msg}`);
  }

  success(msg) {
    console.log(`[${this._timestamp()}] [${this.prefix}] ✅ ${msg}`);
  }
}

module.exports = Logger;
