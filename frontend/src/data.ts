import footballImg from './assets/football.avif'
import basketballImg from './assets/basketboll.png'
import tennisImg from './assets/tennis.avif'
import tableTennisImg from './assets/table-tennis.avif'
import volleyballImg from './assets/voleyball.avif'

export const SPORTS = [
  {
    id: 'football',
    name: 'Futbol',
    players: 842,
    teams: 124,
    games: 67,
    leagues: 18,
    image: footballImg,
  },

  {
    id: 'tennis',
    name: 'Tennis',
    players: 389,
    teams: 0,
    games: 218,
    leagues: 9,
    image: tennisImg,
  },
  {
    id: 'table-tennis',
    name: 'Stolüstü Tennis',
    players: 276,
    teams: 0,
    games: 341,
    leagues: 7,
    image: tableTennisImg,
  },
  {
    id: 'volleyball',
    name: 'Voleybol',
    players: 312,
    teams: 54,
    games: 29,
    leagues: 6,
    image: volleyballImg,
  },
  {
    id: 'basketball',
    name: 'Basketbol',
    players: 531,
    teams: 76,
    games: 42,
    leagues: 11,
    image: basketballImg,
  },
]

// Hər iki siyahı eyni rəqəmləri göstərsin deyə saylar SPORTS-dan götürülür.
function sportCounts(id: string) {
  const { players, teams, leagues } = SPORTS.find((sport) => sport.id === id)!
  return { players, teams, leagues }
}

export const SPORTS1 = [
  {
    id: 'football',
    name: 'Futbol',
    description: 'Komandanı qur, rəqiblər tap və yerli liqalarda mübarizə apar.',
    status: 'Ən populyar',
    teamSize: '6v6 — 11v11',
    ...sportCounts('football'),
    image: footballImg,
  },
  {
    id: 'tennis',
    name: 'Tennis',
    description: 'Səviyyənə uyğun rəqib tap və fərdi matçlarda gücünü göstər.',
    status: 'Aktiv',
    teamSize: '1v1 — 2v2',
    ...sportCounts('tennis'),
    image: tennisImg,
  },
  {
    id: 'table-tennis',
    name: 'Stolüstü Tennis',
    description: 'Rəqibini tap, sürətli matçlara qoşul və reytinqdə yüksəl.',
    status: 'Aktiv',
    teamSize: '1v1 — 2v2',
    ...sportCounts('table-tennis'),
    image: tableTennisImg,
  },
  {
    id: 'volleyball',
    name: 'Voleybol',
    description: 'Komanda yığ, oyun təşkil et və turnirlərdə iştirak et.',
    status: 'Yeni',
    teamSize: '4v4 — 6v6',
    ...sportCounts('volleyball'),
    image: volleyballImg,
  },
  {
    id: 'basketball',
    name: 'Basketbol',
    description: 'Komanda yarat, meydançaya çıx və digər komandalarla yarış.',
    status: 'Populyar',
    teamSize: '3v3 — 5v5',
    ...sportCounts('basketball'),
    image: basketballImg,
  },
]



