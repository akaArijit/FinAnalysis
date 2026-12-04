import { Router } from 'express';
import type { Response, Request } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../lib/api-error';
import rateLimit from 'express-rate-limit';
import { generateUniqueReferralCode } from '../../utils/auth';
import { createTokenPair } from './auth.tokens';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many authentication attempts. Please wait 15 minutes and try again.',
  },
});

const clerkSyncSchema = z.object({
  email: z.string().email('Invalid email address'),
  clerkId: z.string().optional(),
  name: z.string().optional(),
});

// POST /api/auth/clerk-sync
// Synchronizes a Clerk-authenticated user with the Postgres User, ExistingClient, and Portfolio models
router.post('/clerk-sync', authLimiter, async (req: Request, res: Response, next) => {
  try {
    const { email, clerkId, name } = clerkSyncSchema.parse(req.body);
    const formattedEmail = email.toLowerCase().trim();

    // 1. Find existing User in PostgreSQL by email
    let user = await prisma.user.findFirst({
      where: {
        email: { equals: formattedEmail, mode: 'insensitive' },
      },
    });

    // 2. Query ExistingClient database for matching email to link PAN and mutual fund folios
    const clientRecords = await prisma.existingClient.findMany({
      where: { email: { equals: formattedEmail, mode: 'insensitive' } },
    });
    const matchedClient = clientRecords.length > 0 ? clientRecords[0] : null;

    // Check if matchedClient's PAN is already claimed by another User record
    let linkablePan: string | null = null;
    if (matchedClient?.pan) {
      const existingPanOwner = await prisma.user.findUnique({
        where: { pan: matchedClient.pan },
        select: { id: true },
      });
      if (!existingPanOwner || (user && existingPanOwner.id === user.id)) {
        linkablePan = matchedClient.pan;
      }
    }

    if (user) {
      // User exists: update missing fields, ensure role is CLIENT (unless ADMIN), and link PAN if available
      const updateData: any = {};

      if (!user.name && (name || matchedClient?.name)) {
        updateData.name = name || matchedClient?.name;
      }

      if (!user.pan && linkablePan) {
        updateData.pan = linkablePan;
      }

      if (user.role !== 'ADMIN') {
        updateData.role = matchedClient ? 'CLIENT' : user.role;
      }

      if (Object.keys(updateData).length > 0) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: updateData,
        });
      }
    } else {
      // User does not exist yet: create user and auto-link PAN from ExistingClient if unclaimed
      const refCode = await generateUniqueReferralCode();
      const pan = linkablePan;
      const role = matchedClient ? 'CLIENT' : 'GUEST';

      user = await prisma.user.create({
        data: {
          email: formattedEmail,
          name: name || matchedClient?.name || null,
          pan,
          role,
          referralCode: refCode,
        },
      });
    }

    // Ensure Client relationship is established for mutual fund portfolio access
    if (matchedClient || user.role === 'CLIENT') {
      await prisma.client.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          activePlan: 'PREMIUM',
          advisorNotes: 'Authenticated via Clerk',
          activatedAt: new Date(),
        },
      });
    }

    // 3. Issue application session token pair
    const tokens = await createTokenPair(user, res);

    res.json({
      success: true,
      data: {
        token: tokens.token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          phone: user.phone,
          pan: user.pan,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
