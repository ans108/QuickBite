const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

let cached = global.__quickbiteMongoose;

if (!cached) {
  cached = global.__quickbiteMongoose = {
    conn: null,
    promise: null,
    memoryServer: null,
  };
}

/**
 * Establishes and caches a Mongoose connection across serverless invocations.
 */
async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  let uri = process.env.MONGODB_URI;

  if (!uri && process.env.NODE_ENV !== 'production' && process.env.USE_MEMORY_DB === 'true') {
    if (!cached.memoryServer) {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const cacheRoot = path.resolve(__dirname, '../.mongodb-cache');
      const downloadDir = process.env.MONGOMS_DOWNLOAD_DIR || path.join(cacheRoot, 'binaries');
      fs.mkdirSync(downloadDir, { recursive: true });

      // Remove stale ephemeral run-* directories from previous exited sessions
      for (const entry of fs.readdirSync(cacheRoot)) {
        if (entry.startsWith('run-')) {
          try {
            fs.rmSync(path.join(cacheRoot, entry), { recursive: true, force: true });
          } catch {
            // Ignore active lock files if another process holds a run-* dir
          }
        }
      }
      const dbPath = fs.mkdtempSync(path.join(cacheRoot, 'run-'));

      const binaryOpts = {
        downloadDir,
        ...(process.platform === 'win32' && process.arch === 'arm64' ? { arch: 'x64' } : {}),
      };
      cached.memoryServer = await MongoMemoryServer.create({
        binary: binaryOpts,
        instance: { dbPath, launchTimeout: 30000 },
      });
    }
    uri = cached.memoryServer.getUri();
  }

  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

module.exports = connectDB;
