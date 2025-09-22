/**
 * WebWorker for calculating MD5 hash
 * 用于在后台线程计算MD5哈希值，避免阻塞主线程
 */

// 导入crypto-js库用于MD5计算
importScripts('https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js');

self.onmessage = function(e) {
  const { arrayBuffer } = e.data;
  
  try {
    // 将ArrayBuffer转换为WordArray
    const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
    
    // 计算MD5哈希
    const hash = CryptoJS.MD5(wordArray).toString();
    
    // 发送结果回主线程
    self.postMessage({ hash });
  } catch (error) {
    // 发送错误回主线程
    self.postMessage({ error: error.message });
  }
};
