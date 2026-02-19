import { Request, Response, NextFunction } from 'express';
import { ProviderProfile } from '../models/ProviderProfile';
import { sendError } from '../utils/response';

export async function loadProviderProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.user || req.user.role !== 'provider') {
    next();
    return;
  }
  try {
    const profile = await ProviderProfile.findOne({
      where: { userId: req.user.id },
    });
    if (profile) {
      req.providerProfile = {
        id: profile.id,
        userId: profile.userId,
        bio: profile.bio,
        experienceYears: profile.experienceYears,
        profileImage: profile.profileImage,
        isVerified: profile.isVerified,
        rating: Number(profile.rating),
        totalReviews: profile.totalReviews,
      };
    }
    next();
  } catch (err) {
    next(err);
  }
}
