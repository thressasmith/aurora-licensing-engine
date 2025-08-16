import { performanceMonitor } from './performanceMonitoring';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  tags?: string[]; // Cache tags for invalidation
  compress?: boolean; // Whether to compress data
}

export interface CacheStats {
  hits: number;
  misses: number;
  hitRate: number;
  totalRequests: number;
  memoryUsage: number;
  keysCount: number;
}

export class CacheService {
  private client: any; // Redis client
  private stats: CacheStats;
  private tagIndex: Map<string, Set<string>> = new Map(); // Tag to keys mapping
  private keyTags: Map<string, string[]> = new Map(); // Key to tags mapping
  private isConnected: boolean = false;

  constructor(redisUrl?: string) {
    this.stats = {
      hits: 0,
      misses: 0,
      hitRate: 0,
      totalRequests: 0,
      memoryUsage: 0,
      keysCount: 0,
    };

    this.initializeRedis(redisUrl);
  }

  private async initializeRedis(redisUrl?: string) {
    try {
      // In a real application, you would use a Redis client like 'redis' or 'ioredis'
      // For demo purposes, we'll simulate Redis behavior
      this.client = {
        get: this.mockGet.bind(this),
        set: this.mockSet.bind(this),
        setex: this.mockSetex.bind(this),
        del: this.mockDel.bind(this),
        keys: this.mockKeys.bind(this),
        info: this.mockInfo.bind(this),
        scan: this.mockScan.bind(this),
      };

      this.isConnected = true;
      console.log('Cache service initialized');
    } catch (error) {
      console.error('Failed to initialize Redis:', error);
      this.isConnected = false;
    }
  }

  // Mock Redis methods for demonstration
  private async mockGet(key: string): Promise<string | null> {
    const value = localStorage.getItem(`cache_${key}`);
    if (value) {
      const parsed = JSON.parse(value);
      if (parsed.expiry && Date.now() > parsed.expiry) {
        localStorage.removeItem(`cache_${key}`);
        return null;
      }
      return parsed.data;
    }
    return null;
  }

  private async mockSet(key: string, value: string): Promise<void> {
    localStorage.setItem(`cache_${key}`, value);
  }

  private async mockSetex(key: string, ttl: number, value: string): Promise<void> {
    const data = {
      data: value,
      expiry: Date.now() + ttl * 1000,
    };
    localStorage.setItem(`cache_${key}`, JSON.stringify(data));
  }

  private async mockDel(keys: string | string[]): Promise<number> {
    const keyArray = Array.isArray(keys) ? keys : [keys];
    let deleted = 0;
    keyArray.forEach(key => {
      if (localStorage.removeItem(`cache_${key}`)) {
        deleted++;
      }
    });
    return deleted;
  }

  private async mockKeys(pattern: string): Promise<string[]> {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('cache_') && this.matchPattern(key, pattern)) {
        keys.push(key.replace('cache_', ''));
      }
    }
    return keys;
  }

  private async mockInfo(): Promise<string> {
    return 'redis_version:6.0.0\nused_memory:1048576\nused_memory_peak:2097152\nconnected_clients:1';
  }

  private async mockScan(cursor: number, pattern: string): Promise<[number, string[]]> {
    const keys = await this.mockKeys(pattern);
    return [0, keys];
  }

  private matchPattern(key: string, pattern: string): boolean {
    const regex = pattern.replace(/\*/g, '.*').replace(/\?/g, '.');
    return new RegExp(regex).test(key);
  }

  // Get value from cache
  async get<T>(key: string): Promise<T | null> {
    if (!this.isConnected) {
      return null;
    }

    const start = Date.now();
    this.stats.totalRequests++;

    try {
      const value = await this.client.get(key);
      
      if (value !== null) {
        this.stats.hits++;
        const duration = Date.now() - start;
        
        // Record cache hit performance
        performanceMonitor.timing('cache_hit', duration, { key });
        performanceMonitor.increment('cache_hit', 1);
        
        return JSON.parse(value);
      } else {
        this.stats.misses++;
        performanceMonitor.increment('cache_miss', 1);
      }
    } catch (error) {
      console.error('Cache get error:', error);
      performanceMonitor.increment('cache_error', 1);
    }

    this.updateHitRate();
    return null;
  }

  // Set value in cache
  async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    const { ttl = 3600, tags = [] } = options;
    const start = Date.now();

    try {
      const serializedValue = JSON.stringify(value);
      
      if (ttl > 0) {
        await this.client.setex(key, ttl, serializedValue);
      } else {
        await this.client.set(key, serializedValue);
      }

      // Update tag index
      this.updateTagIndex(key, tags);

      const duration = Date.now() - start;
      performanceMonitor.timing('cache_set', duration, { key, ttl });
    } catch (error) {
      console.error('Cache set error:', error);
      performanceMonitor.increment('cache_error', 1);
    }
  }

  // Get or set pattern (cache-aside)
  async getOrSet<T>(
    key: string,
    fetchFunction: () => Promise<T>,
    options: CacheOptions = {}
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const value = await fetchFunction();
    await this.set(key, value, options);
    return value;
  }

  // Delete key from cache
  async delete(key: string): Promise<boolean> {
    if (!this.isConnected) {
      return false;
    }

    try {
      const result = await this.client.del(key);
      
      // Remove from tag index
      this.removeFromTagIndex(key);
      
      return result > 0;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  // Invalidate cache by tags
  async invalidateByTags(tags: string[]): Promise<number> {
    if (!this.isConnected) {
      return 0;
    }

    const keysToDelete = new Set<string>();
    
    for (const tag of tags) {
      const keys = this.tagIndex.get(tag);
      if (keys) {
        keys.forEach(key => keysToDelete.add(key));
      }
    }

    if (keysToDelete.size === 0) {
      return 0;
    }

    try {
      const result = await this.client.del(Array.from(keysToDelete));
      
      // Clean up tag index
      keysToDelete.forEach(key => this.removeFromTagIndex(key));
      
      return result;
    } catch (error) {
      console.error('Cache invalidate by tags error:', error);
      return 0;
    }
  }

  // Invalidate cache by pattern
  async invalidateByPattern(pattern: string): Promise<number> {
    if (!this.isConnected) {
      return 0;
    }

    try {
      const keys = await this.client.keys(pattern);
      if (keys.length === 0) {
        return 0;
      }

      const result = await this.client.del(keys);
      
      // Clean up tag index for deleted keys
      keys.forEach(key => this.removeFromTagIndex(key));
      
      return result;
    } catch (error) {
      console.error('Cache invalidate by pattern error:', error);
      return 0;
    }
  }

  // Clear all cache
  async clear(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      const keys = await this.client.keys('*');
      if (keys.length > 0) {
        await this.client.del(keys);
      }
      
      // Clear tag index
      this.tagIndex.clear();
      this.keyTags.clear();
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  // Get cache statistics
  async getStats(): Promise<CacheStats> {
    if (!this.isConnected) {
      return this.stats;
    }

    try {
      const info = await this.client.info();
      const lines = info.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('used_memory:')) {
          this.stats.memoryUsage = parseInt(line.split(':')[1]);
        }
      }

      // Count keys
      const keys = await this.client.keys('*');
      this.stats.keysCount = keys.length;
    } catch (error) {
      console.error('Failed to get cache stats:', error);
    }

    return this.stats;
  }

  // Update tag index
  private updateTagIndex(key: string, tags: string[]) {
    // Remove old tags
    this.removeFromTagIndex(key);
    
    // Add new tags
    this.keyTags.set(key, tags);
    tags.forEach(tag => {
      if (!this.tagIndex.has(tag)) {
        this.tagIndex.set(tag, new Set());
      }
      this.tagIndex.get(tag)!.add(key);
    });
  }

  // Remove key from tag index
  private removeFromTagIndex(key: string) {
    const tags = this.keyTags.get(key);
    if (tags) {
      tags.forEach(tag => {
        const keys = this.tagIndex.get(tag);
        if (keys) {
          keys.delete(key);
          if (keys.size === 0) {
            this.tagIndex.delete(tag);
          }
        }
      });
      this.keyTags.delete(key);
    }
  }

  // Update hit rate
  private updateHitRate() {
    this.stats.hitRate = this.stats.totalRequests > 0 
      ? this.stats.hits / this.stats.totalRequests 
      : 0;
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    if (!this.isConnected) {
      return false;
    }

    try {
      await this.client.info();
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get cache keys by tag
  async getKeysByTag(tag: string): Promise<string[]> {
    const keys = this.tagIndex.get(tag);
    return keys ? Array.from(keys) : [];
  }

  // Get all tags
  async getAllTags(): Promise<string[]> {
    return Array.from(this.tagIndex.keys());
  }

  // Set multiple values
  async mset(values: Record<string, any>, options: CacheOptions = {}): Promise<void> {
    const promises = Object.entries(values).map(([key, value]) => 
      this.set(key, value, options)
    );
    await Promise.all(promises);
  }

  // Get multiple values
  async mget<T>(keys: string[]): Promise<(T | null)[]> {
    const promises = keys.map(key => this.get<T>(key));
    return Promise.all(promises);
  }

  // Increment counter
  async increment(key: string, value: number = 1, options: CacheOptions = {}): Promise<number> {
    const current = await this.get<number>(key) || 0;
    const newValue = current + value;
    await this.set(key, newValue, options);
    return newValue;
  }

  // Decrement counter
  async decrement(key: string, value: number = 1, options: CacheOptions = {}): Promise<number> {
    return this.increment(key, -value, options);
  }

  // Check if key exists
  async exists(key: string): Promise<boolean> {
    const value = await this.get(key);
    return value !== null;
  }

  // Set expiration for existing key
  async expire(key: string, ttl: number): Promise<boolean> {
    if (!this.isConnected) {
      return false;
    }

    try {
      const value = await this.get(key);
      if (value !== null) {
        await this.set(key, value, { ttl });
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Get time to live for key
  async ttl(key: string): Promise<number> {
    // This is a simplified implementation
    // In a real Redis implementation, you would use the TTL command
    return -1; // -1 means no expiration
  }
}

// Export singleton instance
export const cacheService = new CacheService();

// Export cache decorator for methods
export function Cache(ttl: number = 3600, tags: string[] = []) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const key = `${target.constructor.name}_${propertyName}_${JSON.stringify(args)}`;
      
      try {
        return await cacheService.getOrSet(key, () => method.apply(this, args), { ttl, tags });
      } catch (error) {
        // If cache fails, fall back to original method
        return method.apply(this, args);
      }
    };
  };
}
