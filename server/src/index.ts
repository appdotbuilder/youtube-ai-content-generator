import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schemas
import { 
  generateContentInputSchema, 
  getContentByIdInputSchema 
} from './schema';

// Import handlers
import { generateContent } from './handlers/generate_content';
import { getAllContent } from './handlers/get_all_content';
import { getContentById } from './handlers/get_content_by_id';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check endpoint
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Generate marketing content from YouTube URL
  generateContent: publicProcedure
    .input(generateContentInputSchema)
    .mutation(({ input }) => generateContent(input)),

  // Get all previously generated content
  getAllContent: publicProcedure
    .query(() => getAllContent()),

  // Get specific content generation by ID
  getContentById: publicProcedure
    .input(getContentByIdInputSchema)
    .query(({ input }) => getContentById(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();