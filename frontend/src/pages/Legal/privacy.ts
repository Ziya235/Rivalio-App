import type { LegalDoc } from './types'

/**
 * Written from what the app actually stores and shows: keep it in step when
 * the data model, the hosting or the account features change.
 */
export const PRIVACY_POLICY: LegalDoc = {
  eyebrow: 'Hüquqi',
  title: 'Məxfilik Siyasəti',
  intro:
    'Rivalio-dan istifadə edəndə hansı məlumatları topladığımızı, onları nə üçün işlətdiyimizi, kimin gördüyünü və onlar üzərində hansı hüquqlarının olduğunu burada izah edirik.',
  updated: '23 dekabr 2026',
  sections: [
    {
      id: 'collect',
      title: 'Topladığımız məlumatlar',
      paragraphs: ['Qeydiyyat zamanı səndən bunları istəyirik:'],
      items: [
        'Ad, soyad və istifadəçi adı',
        'E-poçt ünvanı',
        'Doğum tarixi',
        'Şifrə. Onu açıq mətn kimi saxlamırıq, yalnız geri çevrilməyən heşini saxlayırıq.',
      ],
      after:
        'Profilinə istəsən haqqında mətni, iş yerini, təhsil yerini və profil şəklini əlavə edə bilərsən. Bunlar məcburi deyil.',
    },
    {
      id: 'activity',
      title: 'Platformadakı fəaliyyətin',
      paragraphs: ['Platformadan istifadə etdikcə aşağıdakı məlumatlar yaranır və saxlanılır:'],
      items: [
        'Yaratdığın və ya qoşulduğun komandalar, liqalar və çempionatlar',
        'Oyunlar, nəticələr, qol, asist və oynadığın oyunların sayı',
        'Liqa heyətindəki yerin: komandaya nə vaxt əlavə olunduğun və liqa adminin təsdiq və ya rədd qərarı',
        'Dostluq sorğuları və dostların',
        'Chat mesajların və onların oxunma vəziyyəti',
        'Bildirişlər və platformada son aktiv olduğun vaxt',
        'Yüklədiyin şəkillər, məsələn komanda loqosu və profil şəkli',
      ],
    },
    {
      id: 'use',
      title: 'Məlumatları nə üçün istifadə edirik',
      items: [
        'Hesabını yaratmaq, səni tanımaq və hesabını qorumaq',
        'Komanda, liqa, çempionat və oyun funksiyalarını işlətmək, cədvəl və statistikanı hesablamaq',
        'Liqalarda heyət qaydalarını tətbiq etmək: liqaya qoşulandan sonra əlavə olunan oyunçunun rəsmi oyunda iştirakı üçün admin təsdiqi',
        'Dostlarınla yazışmanı və bildirişləri çatdırmaq',
        'Sui-istifadənin qarşısını almaq və platformanın təhlükəsizliyini təmin etmək',
      ],
      after: 'Məlumatlarını satmırıq və reklam məqsədilə başqalarına vermirik.',
    },
    {
      id: 'visibility',
      title: 'Məlumatlarını kim görür',
      items: [
        'Digər istifadəçilər: adın, istifadəçi adın, profil şəklin, haqqında mətni, iş və təhsil yerin, doğum tarixin, komandaların, liqaların və statistikan.',
        'Komanda kapitanları və liqa üzvləri: komanda heyətindəki yerin və oyunlardakı hadisələr (qol, asist, kart).',
        'Liqa adminləri: liqalarındakı komandaların heyəti, o cümlədən yeni əlavə olunan oyunçunu təsdiqləmək üçün onun profil məlumatları və heyət tarixçəsi.',
        'Chat mesajlarını yalnız söhbətin iştirakçıları görür.',
      ],
      after:
        'Profillər, komandalar və yarış məlumatları yalnız platformaya giriş etmiş istifadəçilərə görünür. Admin hesabları oyunçu kimi görünmür və axtarışda çıxmır.',
    },
    {
      id: 'storage',
      title: 'Brauzerdə saxlanan məlumatlar',
      paragraphs: [
        'Reklam və ya izləmə cookie-ləri, həmçinin analitika xidmətləri istifadə etmirik. Brauzerinin yerli yaddaşında (localStorage) yalnız bunları saxlayırıq:',
      ],
      items: [
        'Giriş sessiyan üçün token. 7 gün qüvvədə olur, çıxış edəndə silinir.',
        'Seçdiyin tema: açıq və ya tünd',
        'Hansı bildiriş və mesajları artıq gördüyün',
      ],
    },
    {
      id: 'providers',
      title: 'Xidmət təminatçıları',
      paragraphs: [
        'Platforma Render serverlərində işləyir, məlumatlar Neon tərəfindən idarə olunan PostgreSQL bazasında saxlanılır. Bu təminatçılar məlumatları yalnız xidməti işlətmək üçün emal edir.',
      ],
    },
    {
      id: 'retention',
      title: 'Nə qədər saxlayırıq',
      paragraphs: [
        'Məlumatlarını hesabın aktiv olduğu müddətdə saxlayırıq. Liqa heyətinin tarixçəsi və oyun nəticələri yarışın düzgünlüyü üçün saxlanılır: oyunçu komandadan çıxsa da, onun heyətdəki qeydi tarixçədə qalır. Sildiyin chat mesajı söhbətdə artıq göstərilmir.',
      ],
    },
    {
      id: 'rights',
      title: 'Sənin hüquqların',
      items: [
        'Profil məlumatlarını istənilən vaxt profil səhifəsindən görmək və dəyişmək',
        'Haqqında saxladığımız məlumatların surətini istəmək',
        'Yanlış məlumatın düzəldilməsini istəmək',
        'Hesabının və şəxsi məlumatlarının silinməsini istəmək',
      ],
      after:
        'Hesabın silinməsi hazırda sorğu ilə həyata keçirilir. Liqa tarixçəsi və oyun nəticələri kimi yarışa aid qeydlər digər iştirakçıların nəticələrinə təsir etdiyi üçün adsızlaşdırılmış şəkildə qala bilər.',
    },
    {
      id: 'security',
      title: 'Təhlükəsizlik',
      paragraphs: [
        'Şifrələr heş halında saxlanılır, server ilə əlaqə şifrələnmiş kanalla aparılır və hər sorğuda hesabının icazələri yoxlanılır. Heç bir sistem tam risksiz deyil, ona görə şifrəni başqaları ilə paylaşma və başqa saytlarda istifadə etmə.',
      ],
    },
    {
      id: 'changes',
      title: 'Dəyişikliklər',
      paragraphs: [
        'Bu siyasəti dəyişə bilərik. Dəyişiklik olanda yuxarıdakı “son yenilənmə” tarixini yeniləyirik. Əhəmiyyətli dəyişiklikləri platformada ayrıca bildirəcəyik.',
      ],
    },
  ],
}
