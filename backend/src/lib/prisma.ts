import dns from 'dns';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

// Fallback to public DNS (8.8.8.8 / 1.1.1.1) when local router/ISP DNS fails to resolve hosts (e.g. *.aws.neon.tech)
const originalLookup = dns.lookup;
const fallbackResolver = new dns.Resolver();
fallbackResolver.setServers(['8.8.8.8', '1.1.1.1']);

(dns as any).lookup = function lookupWithFallback(
  hostname: string,
  options: any,
  callback?: any,
) {
  let opts = options;
  let cb = callback;
  if (typeof opts === 'function') {
    cb = opts;
    opts = {};
  }

  return (originalLookup as any).call(dns, hostname, opts, (err: any, address: any, family: any) => {
    if (!err) {
      return cb(null, address, family);
    }

    fallbackResolver.resolve4(hostname, (rErr, addresses) => {
      if (!rErr && addresses && addresses.length > 0) {
        if (opts && opts.all) {
          return cb(
            null,
            addresses.map((addr) => ({ address: addr, family: 4 })),
          );
        }
        return cb(null, addresses[0], 4);
      }
      return cb(err, address, family);
    });
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === 'production'
        ? ['warn', 'error']
        : ['query', 'info', 'warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
