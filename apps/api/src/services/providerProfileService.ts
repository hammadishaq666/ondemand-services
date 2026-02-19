import { ProviderProfile } from '../models/ProviderProfile';

export async function getOrCreateProviderProfile(userId: number): Promise<ProviderProfile> {
  let profile = await ProviderProfile.findOne({ where: { userId } });
  if (!profile) {
    profile = await ProviderProfile.create({ userId });
  }
  return profile;
}

export async function getProviderProfileByUserId(userId: number): Promise<ProviderProfile | null> {
  return ProviderProfile.findOne({ where: { userId } });
}

export async function updateProviderProfile(
  userId: number,
  data: Partial<{
    bio: string;
    experienceYears: number;
    profileImage: string;
  }>
): Promise<ProviderProfile> {
  const profile = await getOrCreateProviderProfile(userId);
  await profile.update(data);
  return profile;
}
