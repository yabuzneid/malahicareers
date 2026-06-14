export interface ApplicationList {
  id: number; referenceNumber: string; fullName: string; mobile: string;
  email: string; speciality: string; profession: string; branch: string;
  nationality: string; status: string; statusColor: string;
  isShortlisted: boolean; submittedAt: string;
}
export interface ApplicationDetail extends ApplicationList {
  firstName: string; fatherName: string; grandfatherName: string; familyName: string;
  bio?: string; cvFileName?: string; statusId: number; adminNotes?: string;
  lastUpdatedBy?: string; lastUpdatedAt?: string;
}
export interface LookupItem { id: number; nameEn: string; nameAr: string; isActive: boolean; }
export interface StatusItem extends LookupItem { badgeColor: string; }
export interface EmailTemplateItem { id: number; key: string; language: string; subject: string; body: string; }
export interface ApplicationNote { id: number; content: string; authorName: string; createdAt: string; }
export interface AdminUser { id: string; name: string; email: string; role: string; isActive: boolean; createdAt: string; }
export interface SystemSettingItem { key: string; value: string; description?: string; }
