// src/cache/CacheService.ts
import { createHash } from 'crypto';

export interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export class CacheService {
  private cache = new Map<string, CacheEntry<any>>();
  private defaultTTL: number;
  private stats = {
    hits: 0,
    misses: 0
  };

  constructor(defaultTTL: number = 300) {
    this.defaultTTL = defaultTTL * 1000;
  }

  generateHash(input: string): string {
    return createHash('sha256').update(input).digest('hex');
  }

  set<T>(key: string, data: T, ttl?: number): void {
    const expiresAt = Date.now() + (ttl ? ttl * 1000 : this.defaultTTL);
    this.cache.set(key, { data, expiresAt });
    console.log(`✅ Cache set: ${key.substring(0, 20)}...`);
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      console.log(`❌ Cache miss: ${key.substring(0, 20)}...`);
      this.stats.misses++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      console.log(`🗑️ Cache expired: ${key.substring(0, 20)}...`);
      this.stats.misses++;
      return null;
    }

    console.log(`✅ Cache hit: ${key.substring(0, 20)}...`);
    this.stats.hits++;
    return entry.data as T;
  }

  delete(key: string): void {
    this.cache.delete(key);
    console.log(`🗑️ Cache evicted: ${key.substring(0, 20)}...`);
  }

  // CORRIGIDO: Agora retorna number
  cleanup(): number {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        cleaned++;
      }
    }
    
    if (cleaned > 0) {
      console.log(`🧹 Cache cleanup: removed ${cleaned} expired entries`);
    }
    return cleaned;
  }

  getStats() {
    const now = Date.now();
    let valid = 0;
    let expired = 0;
    
    for (const entry of this.cache.values()) {
      if (now > entry.expiresAt) {
        expired++;
      } else {
        valid++;
      }
    }
    
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 
      ? (this.stats.hits / totalRequests) * 100 
      : 0;
    
    return {
      total: this.cache.size,
      valid,
      expired,
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRate: `${hitRate.toFixed(2)}%`,
      size: `${(this.getCacheSize() / 1024).toFixed(2)} KB`
    };
  }

  clear(): void {
    this.cache.clear();
    this.stats.hits = 0;
    this.stats.misses = 0;
    console.log('🧹 Cache totalmente limpo');
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }

  private getCacheSize(): number {
    let size = 0;
    for (const [key, entry] of this.cache.entries()) {
      size += Buffer.byteLength(key, 'utf8');
      try {
        const dataStr = JSON.stringify(entry.data);
        size += Buffer.byteLength(dataStr, 'utf8');
      } catch (error) {
        size += 100;
      }
      size += 8;
    }
    return size;
  }

  getKeys(): string[] {
    const now = Date.now();
    const keys: string[] = [];
    
    for (const [key, entry] of this.cache.entries()) {
      if (now <= entry.expiresAt) {
        keys.push(key);
      }
    }
    
    return keys;
  }
}