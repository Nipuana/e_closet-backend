export interface AuthUser {
  email: string;
  username: string;
  password: string;
  profilePicture?: string;
  subscription_tier?: 'Free' | 'Pro';
}