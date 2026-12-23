import type { LegalDoc } from './types'

export const TERMS_OF_USE: LegalDoc = {
  eyebrow: 'Hüquqi',
  title: 'İstifadə Şərtləri',
  intro:
    'Rivalio oyunçuları, komandaları və liqaları bir araya gətirən sosial idman platformasıdır. Hesab yaradanda və platformadan istifadə edəndə bu şərtləri qəbul etmiş olursan.',
  updated: '23 dekabr 2026',
  sections: [
    {
      id: 'account',
      title: 'Hesab',
      items: [
        'Qeydiyyatda doğru məlumat ver: adın, soyadın və doğum tarixin həqiqi olmalıdır.',
        '16 yaşdan kiçiksənsə, platformadan valideyninin və ya qəyyumunun razılığı ilə istifadə et.',
        'Hər şəxsin bir hesabı olmalıdır. Başqasının adından hesab yaratma.',
        'Şifrəni qoru. Hesabında baş verən fəaliyyətə görə sən cavabdehsən.',
      ],
    },
    {
      id: 'teams',
      title: 'Komandalar və kapitanlar',
      items: [
        'Komandanı yaradan istifadəçi onun kapitanıdır və heyəti idarə edir.',
        'Oyunçunu yalnız onun razılığı ilə komandaya əlavə et: dəvəti oyunçu özü qəbul edir.',
        'Kapitan komandanın adına göndərilən liqa və çempionat dəvətlərinə cavab verir.',
      ],
    },
    {
      id: 'leagues',
      title: 'Liqalar və heyət qaydaları',
      paragraphs: [
        'Liqanı onu yaradan admin idarə edir: komandaları dəvət edir, oyunları planlaşdırır, nəticələri və hadisələri qeyd edir.',
      ],
      items: [
        'Komanda liqaya qoşulanda onun o anki heyəti liqanın ilkin, təsdiqli heyəti kimi qeyd olunur.',
        'Liqaya qoşulandan sonra əlavə olunan oyunçu liqa admini təsdiqləyənə qədər rəsmi liqa oyunlarında iştirak edə bilməz.',
        'Liqa admini yeni oyunçunu təsdiqləyə və ya rədd edə bilər. Rədd edilən oyunçu həmin liqanın rəsmi oyunlarında oynaya bilməz.',
        'Bir liqadakı təsdiq başqa liqaya keçmir.',
        'Heyətdəki bütün dəyişikliklər, o cümlədən çıxarılan oyunçular, liqanın heyət tarixçəsində qalır.',
      ],
      after:
        'Oyunların nəticələri və statistika liqa admininin qeydlərinə əsasən hesablanır. Nəticə ilə razı deyilsənsə, liqa admini ilə əlaqə saxla.',
    },
    {
      id: 'conduct',
      title: 'Davranış qaydaları',
      paragraphs: ['Platformada hamı üçün təhlükəsiz və ədalətli mühit istəyirik. Qadağandır:'],
      items: [
        'Təhqir, təhdid, təqib və ayrı-seçkilik',
        'Spam, saxta komanda, saxta oyun təklifi və ya saxta hesab',
        'Nəticələri və ya heyəti saxtalaşdırmaq, heyət qaydalarından yan keçməyə çalışmaq',
        'Başqasının şəxsi məlumatını onun icazəsi olmadan paylaşmaq',
        'Qanuna zidd, zorakı və ya uyğunsuz məzmun yükləmək',
        'Platformanın işinə müdaxilə etmək və ya ona icazəsiz giriş əldə etməyə çalışmaq',
      ],
    },
    {
      id: 'content',
      title: 'Sənin məzmunun',
      paragraphs: [
        'Yüklədiyin şəkillər, yazdığın mətnlər və mesajlar sənə məxsusdur. Onları platformada göstərməyimiz və xidməti işlətməyimiz üçün bizə icazə vermiş olursan. Yalnız paylaşmaq hüququn olan məzmunu yüklə.',
      ],
    },
    {
      id: 'moderation',
      title: 'Qaydaların pozulması',
      paragraphs: [
        'Bu şərtləri pozan məzmunu silə, funksiyalara girişi məhdudlaşdıra və ya hesabı dayandıra bilərik. Liqa adminləri də öz liqalarında qaydaları tətbiq edir.',
      ],
    },
    {
      id: 'service',
      title: 'Xidmətin özü',
      paragraphs: [
        'Platformanı daim yaxşılaşdırırıq: funksiyalar dəyişə, əlavə oluna və ya çıxarıla bilər. Xidməti olduğu kimi təqdim edirik və onun fasiləsiz və xətasız işləyəcəyinə zəmanət vermirik. Oyunlar platformadan kənarda, real meydançalarda keçirilir. Oyunda iştirak, sağlamlıq və təhlükəsizlik iştirakçıların öz məsuliyyətidir.',
      ],
    },
    {
      id: 'privacy',
      title: 'Məxfilik',
      paragraphs: [
        'Məlumatlarını necə topladığımızı və istifadə etdiyimizi Məxfilik Siyasətində izah edirik.',
      ],
      link: { label: 'Məxfilik Siyasətini oxu', to: '/privacy' },
    },
    {
      id: 'changes',
      title: 'Dəyişikliklər',
      paragraphs: [
        'Bu şərtləri yeniləyə bilərik. Dəyişiklikdən sonra platformadan istifadəni davam etdirsən, yenilənmiş şərtləri qəbul etmiş olursan. Əhəmiyyətli dəyişiklikləri platformada bildirəcəyik.',
      ],
    },
  ],
}
