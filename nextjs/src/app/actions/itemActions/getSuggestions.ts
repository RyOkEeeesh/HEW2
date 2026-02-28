'use server';

import { readDatabase } from '@/app/lib/_sql/sqlConnect';
import { trace } from '@opentelemetry/api';

export async function getSuggestions(query: string) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getSuggestions', async span => {
    try {
      if (!query) return [];

      const terms = query.split(/\s+/);
      const lastTerm = terms[terms.length - 1];

      if (!lastTerm) return [];

      try {
        let results: string[] = [];

        if (lastTerm.startsWith('#')) {
          const tagQuery = lastTerm.slice(1);
          const categoryResults = await readDatabase.query.categories.findMany({
            columns: { name: true },
            where: (ca, { like }) => like(ca.name, `%${tagQuery}%`),
            limit: 5,
          });
          results = categoryResults.map(c => `#${c.name}`);
        } else if (lastTerm.startsWith('@')) {
          const userQuery = lastTerm.slice(1);
          const userResults = await readDatabase.query.users.findMany({
            columns: { nickName: true },
            where: (us, { like }) => like(us.nickName, `%${userQuery}%`),
            limit: 5,
          });
          results = userResults.map(u => `@${u.nickName}`);
        } else {
          const productResults = await readDatabase.query.products.findMany({
            columns: { name: true },
            where: (prd, { like }) => like(prd.name, `%${lastTerm}%`),
            limit: 5,
          });
          results = productResults.map(p => p.name);
        }
        return results;
      } catch (error) {
        console.error('Error fetching suggestions:', error);
        return [];
      }
    } finally {
      span.end();
    }
  });
}
