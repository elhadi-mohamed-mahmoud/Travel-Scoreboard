import { z } from 'zod';
import { users, appSettings, travelBookings } from './models/auth';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    sendOtp: {
      method: 'POST' as const,
      path: '/api/auth/send-otp',
      input: z.object({
        identifier: z.string(), // email or phone
        type: z.enum(['email', 'whatsapp']),
        flow: z.enum(['login', 'register']),
        language: z.enum(['en', 'fr', 'ar']).optional(),
      }),
      responses: {
        200: z.object({ message: z.string(), success: z.boolean() }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        409: z.object({ message: z.string() }),
      },
    },
    verifyOtp: {
      method: 'POST' as const,
      path: '/api/auth/verify-otp',
      input: z.object({
        identifier: z.string(),
        code: z.string(),
        flow: z.enum(['login', 'register']),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        language: z.enum(['en', 'fr', 'ar']).optional(),
      }),
      responses: {
        200: z.object({ success: z.boolean(), user: z.custom<typeof users.$inferSelect>() }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.custom<typeof users.$inferSelect>().nullable(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.object({ success: z.boolean() }),
      },
    },
  },
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users',
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/users/:id',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/users/:id',
      input: z.object({
        score: z.number().optional(),
        travelCount: z.number().optional(),
        isAdmin: z.boolean().optional(),
        profileImageUrl: z.string().optional(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        language: z.enum(['en', 'fr', 'ar']).optional(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings',
      responses: {
        200: z.custom<typeof appSettings.$inferSelect>().nullable(),
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/settings',
      input: z.object({
        logoUrl: z.string().optional(),
        supportEmail: z.union([z.string().email(), z.literal('')]).optional(),
        supportWhatsApp: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof appSettings.$inferSelect>(),
        401: errorSchemas.unauthorized,
        403: z.object({ message: z.string() }),
      },
    },
  },
  bookings: {
    create: {
      method: 'POST' as const,
      path: '/api/users/:userId/bookings',
      input: z.object({
        origin: z.string().min(1),
        destination: z.string().min(1),
        departureAt: z.string(),
        arrivalAt: z.string(),
        airline: z.string().optional(),
        flightNumber: z.string().optional(),
        bookingReference: z.string().optional(),
        seatClass: z.string().optional(),
        notes: z.string().optional(),
        status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']).optional(),
      }),
      responses: {
        201: z.custom<typeof travelBookings.$inferSelect>(),
        401: errorSchemas.unauthorized,
        403: z.object({ message: z.string() }),
      },
    },
    listByUser: {
      method: 'GET' as const,
      path: '/api/users/:userId/bookings',
      responses: {
        200: z.array(z.custom<typeof travelBookings.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    myBookings: {
      method: 'GET' as const,
      path: '/api/me/bookings',
      responses: {
        200: z.array(z.custom<typeof travelBookings.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/bookings/:id',
      input: z.object({
        origin: z.string().optional(),
        destination: z.string().optional(),
        departureAt: z.string().optional(),
        arrivalAt: z.string().optional(),
        airline: z.string().optional(),
        flightNumber: z.string().optional(),
        bookingReference: z.string().optional(),
        seatClass: z.string().optional(),
        notes: z.string().optional(),
        status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']).optional(),
      }),
      responses: {
        200: z.custom<typeof travelBookings.$inferSelect>(),
        401: errorSchemas.unauthorized,
        403: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/bookings/:id',
      responses: {
        200: z.object({ success: z.boolean() }),
        401: errorSchemas.unauthorized,
        403: z.object({ message: z.string() }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type UserResponse = z.infer<typeof api.users.get.responses[200]>;
export type UpdateUserInput = z.infer<typeof api.users.update.input>;
export type AppSettingsResponse = z.infer<typeof api.settings.get.responses[200]>;
export type UpdateAppSettingsInput = z.infer<typeof api.settings.update.input>;
