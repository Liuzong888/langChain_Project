/**
 * 📌 自定义模块：数学工具库
 *
 * CommonJS 模块规范：
 *  - 每个 .js 文件都是一个独立模块
 *  - 使用 module.exports 导出
 *  - 使用 require() 导入
 */

// 私有函数（不导出，模块外无法访问）
function _validate(a, b) {
  if (typeof a !== 'number' || typeof b !== 'number') {
    throw new TypeError('参数必须是数字');
  }
}

// 导出的公共 API
const MathUtils = {
  /**
   * 加法
   * @param {number} a
   * @param {number} b
   * @returns {number}
   */
  add(a, b) {
    _validate(a, b);
    return a + b;
  },

  /**
   * 减法
   */
  subtract(a, b) {
    _validate(a, b);
    return a - b;
  },

  /**
   * 计算数组平均值
   * @param {number[]} arr
   * @returns {number}
   */
  average(arr) {
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error('请传入非空数组');
    }
    const sum = arr.reduce((acc, val) => acc + val, 0);
    return sum / arr.length;
  },

  /**
   * 判断是否为质数
   * @param {number} n
   * @returns {boolean}
   */
  isPrime(n) {
    if (n < 2) return false;
    for (let i = 2; i <= Math.sqrt(n); i++) {
      if (n % i === 0) return false;
    }
    return true;
  }
};

// CommonJS 导出方式
module.exports = MathUtils;
