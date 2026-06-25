/**
 * 📌 模块四：流（Stream）
 *
 * Stream 是处理大文件/网络数据的核心机制。
 * 不用把数据全部加载到内存，而是分块（chunk）处理。
 *
 * 四种流类型：
 *  - Readable（可读流）：fs.createReadStream, http.IncomingMessage
 *  - Writable（可写流）：fs.createWriteStream, process.stdout
 *  - Duplex（双工流）：可读+可写，如 net.Socket
 *  - Transform（转换流）：读入数据、转换后写出，如 zlib.createGzip
 *
 * 知识点：
 *  - pipe() 管道操作
 *  - 自定义 Transform 流
 *  - 背压（backpressure）原理
 */

const fs = require('fs');
const path = require('path');
const { Transform, Readable } = require('stream');

// ─────────────────────────────────────────────
// 1. 准备演示文件
// ─────────────────────────────────────────────
const srcFile = path.join(__dirname, 'sample.txt');
const outFile = path.join(__dirname, 'output.txt');

// 写入示例文件
const sampleContent = Array.from({ length: 100 }, (_, i) =>
  `第 ${String(i + 1).padStart(3, '0')} 行：Node.js Stream 流处理示例数据 - ${new Date().toISOString()}`
).join('\n');

fs.writeFileSync(srcFile, sampleContent, 'utf-8');

// ─────────────────────────────────────────────
// 2. Readable Stream —— 逐块读取文件
// ─────────────────────────────────────────────
console.log('=== 1. 可读流（Readable）===');

const readStream = fs.createReadStream(srcFile, {
  encoding: 'utf-8',
  highWaterMark: 256  // 每次读取的块大小（字节），默认 64KB
});

let chunkCount = 0;
let totalBytes = 0;

readStream.on('data', (chunk) => {
  chunkCount++;
  totalBytes += Buffer.byteLength(chunk);
  // 只打印前 3 个 chunk 的信息，避免输出太多
  if (chunkCount <= 3) {
    console.log(`  chunk #${chunkCount}，大小: ${Buffer.byteLength(chunk)} 字节`);
  }
});

readStream.on('end', () => {
  console.log(`  ✅ 读取完成，共 ${chunkCount} 个块，总 ${totalBytes} 字节`);
});

readStream.on('error', (err) => {
  console.error('  读取错误:', err.message);
});

// ─────────────────────────────────────────────
// 3. Transform Stream —— 转换流（大写转换器）
// ─────────────────────────────────────────────
console.log('\n=== 2. 转换流（Transform）===');

class UpperCaseTransform extends Transform {
  constructor(options) {
    super({ ...options, encoding: 'utf-8' });
    this._lineCount = 0;
  }

  /**
   * _transform 是核心方法，每次收到 chunk 时调用
   * @param {Buffer|string} chunk - 输入数据块
   * @param {string} encoding - 编码
   * @param {Function} callback - 处理完成后调用，可传入转换结果
   */
  _transform(chunk, encoding, callback) {
    const lines = chunk.toString().split('\n');
    this._lineCount += lines.length;

    // 转换：将内容变为大写
    const transformed = chunk.toString().toUpperCase();

    // 调用 callback 并传入转换后的数据
    callback(null, transformed);
  }

  // _flush 在流结束时调用，可以输出最后的汇总信息
  _flush(callback) {
    callback(null, `\n--- 共处理约 ${this._lineCount} 行 ---\n`);
  }
}

// ─────────────────────────────────────────────
// 4. pipe() —— 管道操作（流的最优雅用法）
// ─────────────────────────────────────────────
console.log('=== 3. pipe 管道操作 ===');

setTimeout(() => {
  // 读取文件 → 大写转换 → 写入新文件
  // pipe 会自动处理背压（backpressure），防止内存溢出
  fs.createReadStream(srcFile, { encoding: 'utf-8' })
    .pipe(new UpperCaseTransform())           // 转换流
    .pipe(fs.createWriteStream(outFile))      // 写入流
    .on('finish', () => {
      console.log(`  ✅ 管道处理完成 → 已写入 ${outFile}`);

      // 验证输出
      const firstLine = fs.readFileSync(outFile, 'utf-8').split('\n')[0];
      console.log(`  输出首行预览: ${firstLine.substring(0, 60)}...`);
    });
}, 200);

// ─────────────────────────────────────────────
// 5. 自定义 Readable 流
// ─────────────────────────────────────────────
console.log('\n=== 4. 自定义 Readable 流（数字生成器）===');

class NumberGenerator extends Readable {
  constructor(max) {
    super({ objectMode: false }); // objectMode: true 可以推送对象而非 Buffer
    this._current = 1;
    this._max = max;
  }

  // _read 是核心方法，消费者需要数据时被调用
  _read() {
    if (this._current <= this._max) {
      // push 数据给消费者
      this.push(`${this._current}\n`);
      this._current++;
    } else {
      // push(null) 表示流结束
      this.push(null);
    }
  }
}

setTimeout(() => {
  const numStream = new NumberGenerator(5);
  process.stdout.write('  生成的数字: ');
  numStream.pipe(process.stdout); // 输出到控制台
  numStream.on('end', () => console.log('\n  ✅ 数字生成器完成'));
}, 400);
