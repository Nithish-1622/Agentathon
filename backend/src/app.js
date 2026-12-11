import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';
import { env, isOriginAllowed } from './config/env.js';
import { loadOpenApiSpec } from './config/swagger.js';
import { createPublicRoutes } from './routes/public.routes.js';
import { createSubmissionRoutes } from './routes/submission.routes.js';
import { createAuthRoutes } from './routes/auth.routes.js';
import { createAdminRoutes } from './routes/admin.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

export function createApp(deps = {}) {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (isOriginAllowed(origin, env.allowedOrigins)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: env.CORS_CREDENTIALS,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
      exposedHeaders: ['Content-Disposition'],
    })
  );

  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Agentathon backend is healthy',
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
    });
  });

  if (env.ENABLE_SWAGGER) {
    try {
      const openApiSpec = loadOpenApiSpec();
      app.use('/api/agentathon/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
      app.get('/api/agentathon/openapi.json', (_req, res) => {
        res.json(openApiSpec);
      });
    } catch {
      // OpenAPI spec optional during partial builds
    }
  }

  const publicRouter = deps.publicRoutes || createPublicRoutes({ controller: deps.publicController });
  const submissionRouter =
    deps.submissionRoutes || createSubmissionRoutes({ controller: deps.submissionController });
  const authRouter =
    deps.authRoutes ||
    createAuthRoutes({
      controller: deps.authController,
      authMiddleware: deps.requireAuth,
      adminMiddleware: deps.requireAdmin,
      csrfMiddleware: deps.csrfProtection,
    });
  const adminRouter =
    deps.adminRoutes ||
    createAdminRoutes({
      controller: deps.adminController,
      authMiddleware: deps.requireAuth,
      adminMiddleware: deps.requireAdmin,
      csrfMiddleware: deps.csrfProtection,
    });

  app.use('/api/agentathon', publicRouter);
  app.use('/api/agentathon', submissionRouter);
  app.use('/api/agentathon', authRouter);
  app.use('/api/agentathon', adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
