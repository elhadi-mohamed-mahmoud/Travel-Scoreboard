export type Language = 'en' | 'fr' | 'ar';

export const translations = {
  en: {
    // General
    appName: 'TravelScore',
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    submit: 'Submit',
    back: 'Back',
    
    // Auth
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    email: 'Email',
    phone: 'Phone Number',
    whatsapp: 'WhatsApp',
    enterEmail: 'Enter your email',
    enterPhone: 'Enter your WhatsApp number',
    sendCode: 'Send Verification Code',
    verifyCode: 'Verify Code',
    enterCode: 'Enter the 6-digit code',
    codeSent: 'Verification code sent!',
    invalidCode: 'Invalid or expired code',
    selectLanguage: 'Select your language',
    firstName: 'First Name',
    lastName: 'Last Name',
    
    // Dashboard
    dashboard: 'Dashboard',
    myScore: 'My Score',
    myTravels: 'My Travels',
    points: 'Points',
    travels: 'Travels',
    profile: 'Profile',
    updateProfile: 'Update Profile',
    profileImageUrl: 'Profile Image URL',
    
    // Admin
    admin: 'Admin Panel',
    allUsers: 'All Users',
    updateUser: 'Update User',
    increaseScore: 'Increase Score',
    decreaseScore: 'Decrease Score',
    increaseTravels: 'Increase Travels',
    decreaseTravels: 'Decrease Travels',
    
    // Support
    support: 'Support',
    contactSupport: 'Contact Support',
    contactViaWhatsApp: 'Message us on WhatsApp',
    supportDescription: 'Have questions? Contact our support team directly via WhatsApp.',
    
    // Landing
    welcome: 'Welcome to TravelScore',
    tagline: 'Track your travels and earn points',
    getStarted: 'Get Started',
    loginWithEmail: 'Login with Email',
    loginWithWhatsApp: 'Login with WhatsApp',
  },
  fr: {
    // General
    appName: 'TravelScore',
    loading: 'Chargement...',
    save: 'Enregistrer',
    cancel: 'Annuler',
    submit: 'Soumettre',
    back: 'Retour',
    
    // Auth
    login: 'Connexion',
    register: 'Inscription',
    logout: 'Déconnexion',
    email: 'Email',
    phone: 'Numéro de téléphone',
    whatsapp: 'WhatsApp',
    enterEmail: 'Entrez votre email',
    enterPhone: 'Entrez votre numéro WhatsApp',
    sendCode: 'Envoyer le code de vérification',
    verifyCode: 'Vérifier le code',
    enterCode: 'Entrez le code à 6 chiffres',
    codeSent: 'Code de vérification envoyé!',
    invalidCode: 'Code invalide ou expiré',
    selectLanguage: 'Sélectionnez votre langue',
    firstName: 'Prénom',
    lastName: 'Nom',
    
    // Dashboard
    dashboard: 'Tableau de bord',
    myScore: 'Mon Score',
    myTravels: 'Mes Voyages',
    points: 'Points',
    travels: 'Voyages',
    profile: 'Profil',
    updateProfile: 'Mettre à jour le profil',
    profileImageUrl: 'URL de l\'image de profil',
    
    // Admin
    admin: 'Panneau Admin',
    allUsers: 'Tous les utilisateurs',
    updateUser: 'Mettre à jour l\'utilisateur',
    increaseScore: 'Augmenter le score',
    decreaseScore: 'Diminuer le score',
    increaseTravels: 'Augmenter les voyages',
    decreaseTravels: 'Diminuer les voyages',
    
    // Support
    support: 'Support',
    contactSupport: 'Contacter le support',
    contactViaWhatsApp: 'Envoyez-nous un message sur WhatsApp',
    supportDescription: 'Vous avez des questions? Contactez notre équipe de support directement via WhatsApp.',
    
    // Landing
    welcome: 'Bienvenue sur TravelScore',
    tagline: 'Suivez vos voyages et gagnez des points',
    getStarted: 'Commencer',
    loginWithEmail: 'Connexion avec Email',
    loginWithWhatsApp: 'Connexion avec WhatsApp',
  },
  ar: {
    // General
    appName: 'TravelScore',
    loading: 'جاري التحميل...',
    save: 'حفظ',
    cancel: 'إلغاء',
    submit: 'إرسال',
    back: 'رجوع',
    
    // Auth
    login: 'تسجيل الدخول',
    register: 'التسجيل',
    logout: 'تسجيل الخروج',
    email: 'البريد الإلكتروني',
    phone: 'رقم الهاتف',
    whatsapp: 'واتساب',
    enterEmail: 'أدخل بريدك الإلكتروني',
    enterPhone: 'أدخل رقم واتساب الخاص بك',
    sendCode: 'إرسال رمز التحقق',
    verifyCode: 'تحقق من الرمز',
    enterCode: 'أدخل الرمز المكون من 6 أرقام',
    codeSent: 'تم إرسال رمز التحقق!',
    invalidCode: 'رمز غير صالح أو منتهي الصلاحية',
    selectLanguage: 'اختر لغتك',
    firstName: 'الاسم الأول',
    lastName: 'اسم العائلة',
    
    // Dashboard
    dashboard: 'لوحة التحكم',
    myScore: 'نقاطي',
    myTravels: 'رحلاتي',
    points: 'نقاط',
    travels: 'رحلات',
    profile: 'الملف الشخصي',
    updateProfile: 'تحديث الملف الشخصي',
    profileImageUrl: 'رابط صورة الملف الشخصي',
    
    // Admin
    admin: 'لوحة الإدارة',
    allUsers: 'جميع المستخدمين',
    updateUser: 'تحديث المستخدم',
    increaseScore: 'زيادة النقاط',
    decreaseScore: 'تقليل النقاط',
    increaseTravels: 'زيادة الرحلات',
    decreaseTravels: 'تقليل الرحلات',
    
    // Support
    support: 'الدعم',
    contactSupport: 'اتصل بالدعم',
    contactViaWhatsApp: 'راسلنا على واتساب',
    supportDescription: 'هل لديك أسئلة؟ تواصل مع فريق الدعم لدينا مباشرة عبر واتساب.',
    
    // Landing
    welcome: 'مرحباً بك في TravelScore',
    tagline: 'تتبع رحلاتك واكسب نقاطًا',
    getStarted: 'ابدأ الآن',
    loginWithEmail: 'تسجيل الدخول بالبريد الإلكتروني',
    loginWithWhatsApp: 'تسجيل الدخول بواتساب',
  },
};

export function t(key: keyof typeof translations.en, lang: Language = 'en'): string {
  return translations[lang][key] || translations.en[key] || key;
}

export function isRtl(lang: Language): boolean {
  return lang === 'ar';
}
