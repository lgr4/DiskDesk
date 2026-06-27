/**
 * db.js — camada de persistência via localStorage
 *
 * Estrutura das chaves:
 *   cwh:coworkings   → array de coworkings
 *   cwh:bookings     → array de reservas (todas, de todos os coworkings)
 *   cwh:users        → array de usuários/proprietários
 *   cwh:initialized  → flag para evitar re-seed
 *
 * Todas as escritas são síncronas e atômicas dentro de cada chave.
 * Para migrar para uma API real: trocar as funções abaixo por fetch().
 */

// ─── Dados iniciais (seed) ───────────────────────────────────────────────────

const SEED_COWORKINGS = [
  {
    id: 1,
    ownerId: "o1",
    name: "Estação Work",
    neighborhood: "Boa Viagem",
    address: "Av. Boa Viagem, 2200 - Recife, PE",
    lat: -8.1186,
    lng: -34.9003,
    rating: 4.8,
    pricePerHour: 35,
    amenities: ["Wi-Fi Gig", "Café incluso", "Impressora", "Ar-condicionado"],
    description: "Espaço moderno com vista para o mar, ideal para reuniões e foco profundo.",
    totalCapacity: 40,
    openHours: "08:00 – 20:00",
    phone: "(81) 99201-3344",
    website: "estacaowork.com.br",
    spaces: [
      { id: "s1", name: "Sala de Reunião A", capacity: 8, type: "meeting" },
      { id: "s2", name: "Sala de Reunião B", capacity: 4, type: "meeting" },
      { id: "s3", name: "Estação Individual", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
      "2026-06-27": ["09:00", "10:00", "13:00", "14:00", "17:00"],
      "2026-06-28": ["10:00", "11:00", "14:00", "15:00", "16:00"],
      "2026-06-29": ["09:00", "10:00", "11:00", "14:00", "16:00"],
      "2026-06-30": ["09:00", "10:00", "14:00", "15:00", "17:00"],
    },
  },
  {
    id: 2,
    ownerId: "o1",
    name: "Hub Recife",
    neighborhood: "Santo Antônio",
    address: "R. do Imperador, 145 - Recife, PE",
    lat: -8.0631,
    lng: -34.8711,
    rating: 4.6,
    pricePerHour: 28,
    amenities: ["Wi-Fi", "Locker", "Recepção", "Estacionamento"],
    description: "No coração histórico do Recife, perfeito para profissionais do centro.",
    totalCapacity: 60,
    openHours: "07:00 – 22:00",
    phone: "(81) 98877-5500",
    website: "hubrecife.com.br",
    spaces: [
      { id: "s1", name: "Sala Executiva", capacity: 6, type: "meeting" },
      { id: "s2", name: "Sala de Treinamento", capacity: 20, type: "training" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "09:00", "13:00", "14:00", "15:00"],
      "2026-06-27": ["10:00", "11:00", "15:00", "16:00"],
      "2026-06-28": ["09:00", "10:00", "11:00", "16:00"],
      "2026-06-29": ["08:00", "09:00", "13:00", "15:00"],
      "2026-06-30": ["10:00", "11:00", "14:00", "16:00"],
    },
  },
  {
    id: 3,
    ownerId: "o1",
    name: "CoWork Boa Vista",
    neighborhood: "Boa Vista",
    address: "Av. Conde da Boa Vista, 800 - Recife, PE",
    lat: -8.0621,
    lng: -34.8823,
    rating: 4.5,
    pricePerHour: 22,
    amenities: ["Wi-Fi", "Café", "Sala de descanso"],
    description: "Ambiente descontraído e acessível, ótimo para freelancers e startups.",
    totalCapacity: 30,
    openHours: "08:00 – 18:00",
    phone: "(81) 98100-2233",
    website: "coworkboavista.com.br",
    spaces: [
      { id: "s1", name: "Sala Criativa", capacity: 10, type: "meeting" },
      { id: "s2", name: "Estação Flex", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "10:00", "11:00", "14:00", "16:00", "17:00"],
      "2026-06-27": ["08:00", "09:00", "14:00", "15:00"],
      "2026-06-28": ["10:00", "11:00", "13:00", "14:00", "15:00"],
      "2026-06-29": ["09:00", "11:00", "14:00", "16:00"],
      "2026-06-30": ["09:00", "10:00", "14:00", "15:00"],
    },
  },
  {
    id: 4,
    ownerId: "o2",
    name: "Workspot Espinheiro",
    neighborhood: "Espinheiro",
    address: "R. Padre Carapuceiro, 733 - Recife, PE",
    lat: -8.0489,
    lng: -34.9012,
    rating: 4.9,
    pricePerHour: 45,
    amenities: ["Wi-Fi Gig", "Café Premium", "Recepção 24h", "Sala VIP", "Videoconferência"],
    description: "O mais completo da zona norte. Estrutura premium com suporte full-time.",
    totalCapacity: 80,
    openHours: "24h",
    phone: "(81) 99500-8899",
    website: "workspot.com.br",
    spaces: [
      { id: "s1", name: "Boardroom", capacity: 16, type: "meeting" },
      { id: "s2", name: "Sala VIP", capacity: 4, type: "meeting" },
      { id: "s3", name: "Pod Individual", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "13:00", "15:00"],
      "2026-06-27": ["09:00", "11:00", "14:00", "16:00", "17:00"],
      "2026-06-28": ["08:00", "09:00", "10:00", "15:00", "16:00"],
      "2026-06-29": ["09:00", "10:00", "14:00", "17:00"],
      "2026-06-30": ["08:00", "11:00", "13:00", "15:00"],
    },
  },
  {
    id: 5,
    ownerId: "o2",
    name: "Pixel Studio",
    neighborhood: "Torre",
    address: "R. da Aurora, 550 - Recife, PE",
    lat: -8.0699,
    lng: -34.8965,
    rating: 4.7,
    pricePerHour: 30,
    amenities: ["Wi-Fi", "Monitors extras", "Café", "Lounge"],
    description: "Favorito de designers e devs. Ambiente inspirador às margens do Capibaribe.",
    totalCapacity: 25,
    openHours: "09:00 – 21:00",
    phone: "(81) 99333-7700",
    website: "pixelstudio.work",
    spaces: [
      { id: "s1", name: "Sala de Projeto", capacity: 6, type: "meeting" },
      { id: "s2", name: "Estação Dev", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "14:00", "15:00", "17:00"],
      "2026-06-27": ["10:00", "11:00", "13:00", "16:00"],
      "2026-06-28": ["09:00", "10:00", "14:00", "15:00", "16:00"],
      "2026-06-29": ["09:00", "11:00", "13:00", "16:00"],
      "2026-06-30": ["10:00", "11:00", "14:00", "15:00"],
    },
  },
  {
    id: 6,
    ownerId: "o3",
    name: "Pina Hub",
    neighborhood: "Pina",
    address: "Av. Herculano Bandeira, 500 - Recife, PE",
    lat: -8.0901,
    lng: -34.8852,
    rating: 4.8,
    pricePerHour: 40,
    amenities: ["Wi-Fi Gig", "Café incluso", "Ar-condicionado", "Estacionamento"],
    description: "Espaço sofisticado na zona sul, ideal para networking e reuniões de negócios.",
    totalCapacity: 50,
    openHours: "08:00 – 21:00",
    phone: "(81) 98811-2233",
    website: "pinahub.com.br",
    spaces: [
      { id: "s1", name: "Sala Litoral", capacity: 10, type: "meeting" },
      { id: "s2", name: "Mesa Compartilhada", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "09:00", "14:00", "15:00"],
      "2026-06-27": ["10:00", "11:00", "13:00", "16:00"],
      "2026-06-28": ["09:00", "14:00", "15:00", "17:00"],
      "2026-06-29": ["08:00", "10:00", "11:00", "15:00"],
      "2026-06-30": ["09:00", "14:00", "16:00"],
    },
  },
  {
    id: 7,
    ownerId: "o1",
    name: "Casa Forte Work",
    neighborhood: "Casa Forte",
    address: "Praça de Casa Forte, 320 - Recife, PE",
    lat: -8.0375,
    lng: -34.9125,
    rating: 4.9,
    pricePerHour: 38,
    amenities: ["Wi-Fi", "Café Premium", "Lounge", "Área Verde"],
    description: "Tranquilidade e inspiração em um casarão arborizado na zona norte.",
    totalCapacity: 35,
    openHours: "08:00 – 19:00",
    phone: "(81) 99122-4455",
    website: "casafortework.com.br",
    spaces: [
      { id: "s1", name: "Sala Jardim", capacity: 6, type: "meeting" },
      { id: "s2", name: "Estação Foco", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "15:00", "16:00"],
      "2026-06-27": ["08:00", "10:00", "14:00", "17:00"],
      "2026-06-28": ["09:00", "13:00", "15:00"],
      "2026-06-29": ["10:00", "11:00", "14:00", "16:00"],
      "2026-06-30": ["08:00", "09:00", "15:00", "17:00"],
    },
  },
  {
    id: 8,
    ownerId: "o3",
    name: "Várzea Maker",
    neighborhood: "Várzea",
    address: "Av. Afonso Olindense, 1500 - Recife, PE",
    lat: -8.0451,
    lng: -34.9552,
    rating: 4.6,
    pricePerHour: 20,
    amenities: ["Wi-Fi", "Impressora 3D", "Locker", "Sala de descanso"],
    description: "Próximo à UFPE, focado em estudantes, pesquisadores e startups de hardware.",
    totalCapacity: 45,
    openHours: "07:00 – 23:00",
    phone: "(81) 99777-6655",
    website: "varzeamaker.com",
    spaces: [
      { id: "s1", name: "Laboratório A", capacity: 8, type: "training" },
      { id: "s2", name: "Bancada Maker", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00", "18:00"],
      "2026-06-27": ["09:00", "13:00", "15:00", "19:00"],
      "2026-06-28": ["10:00", "14:00", "16:00"],
      "2026-06-29": ["08:00", "11:00", "15:00", "20:00"],
      "2026-06-30": ["09:00", "14:00", "17:00"],
    },
  },
  {
    id: 9,
    ownerId: "o2",
    name: "Derby Central",
    neighborhood: "Derby",
    address: "Praça do Derby, 100 - Recife, PE",
    lat: -8.0553,
    lng: -34.8951,
    rating: 4.5,
    pricePerHour: 25,
    amenities: ["Wi-Fi", "Ar-condicionado", "Recepção", "Acessibilidade"],
    description: "Localização estratégica e acessível, conectando todas as zonas da cidade.",
    totalCapacity: 60,
    openHours: "08:00 – 20:00",
    phone: "(81) 98333-1122",
    website: "derbycentral.com.br",
    spaces: [
      { id: "s1", name: "Sala Circular", capacity: 12, type: "meeting" },
      { id: "s2", name: "Estação Base", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "10:00", "14:00", "15:00", "16:00"],
      "2026-06-27": ["11:00", "13:00", "15:00", "17:00"],
      "2026-06-28": ["09:00", "10:00", "14:00"],
      "2026-06-29": ["10:00", "11:00", "15:00", "16:00"],
      "2026-06-30": ["08:00", "09:00", "14:00", "17:00"],
    },
  },
  {
    id: 10,
    ownerId: "o2",
    name: "Ilha Tech Offices",
    neighborhood: "Ilha do Leite",
    address: "R. Francisco Alves, 250 - Recife, PE",
    lat: -8.0652,
    lng: -34.8955,
    rating: 4.9,
    pricePerHour: 45,
    amenities: ["Wi-Fi Gig", "Salas de Reunião", "Videoconferência", "Café Premium"],
    description: "No coração do polo médico e tecnológico, infraestrutura corporativa de alto padrão.",
    totalCapacity: 100,
    openHours: "07:00 – 22:00",
    phone: "(81) 99911-8877",
    website: "ilhatech.com.br",
    spaces: [
      { id: "s1", name: "Auditório Tech", capacity: 30, type: "training" },
      { id: "s2", name: "Sala Executiva A", capacity: 5, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00", "16:00"],
      "2026-06-27": ["09:00", "11:00", "15:00", "17:00"],
      "2026-06-28": ["08:00", "13:00", "15:00"],
      "2026-06-29": ["10:00", "14:00", "16:00"],
      "2026-06-30": ["09:00", "11:00", "15:00", "16:00"],
    },
  },
  {
    id: 11,
    ownerId: "o4",
    name: "Graças Workstation",
    neighborhood: "Graças",
    address: "R. Amélia, 400 - Recife, PE",
    lat: -8.0402,
    lng: -34.8981,
    rating: 4.7,
    pricePerHour: 32,
    amenities: ["Wi-Fi", "Pet Friendly", "Bicicletário", "Café"],
    description: "Um espaço aconchegante e pet friendly para quem busca qualidade de vida e foco.",
    totalCapacity: 25,
    openHours: "08:00 – 18:00",
    phone: "(81) 98555-4433",
    website: "gracasworkstation.com.br",
    spaces: [
      { id: "s1", name: "Estação Fixa", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Criação", capacity: 4, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "14:00", "15:00"],
      "2026-06-27": ["10:00", "11:00", "16:00"],
      "2026-06-28": ["09:00", "10:00", "14:00", "15:00"],
      "2026-06-29": ["08:00", "14:00", "16:00"],
      "2026-06-30": ["10:00", "13:00", "15:00"],
    },
  },
  {
    id: 12,
    ownerId: "o4",
    name: "Parnamirim Base",
    neighborhood: "Parnamirim",
    address: "R. Des. Góis Cavalcante, 120 - Recife, PE",
    lat: -8.0351,
    lng: -34.9052,
    rating: 4.8,
    pricePerHour: 36,
    amenities: ["Wi-Fi Gig", "Recepção", "Estacionamento", "Cozinha Compartilhada"],
    description: "Estrutura completa com acesso fácil e segurança em um dos melhores bairros.",
    totalCapacity: 40,
    openHours: "08:00 – 20:00",
    phone: "(81) 99444-2211",
    website: "parnamirimbase.com",
    spaces: [
      { id: "s1", name: "Sala Parnamirim", capacity: 8, type: "meeting" },
      { id: "s2", name: "Ilha de Foco", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00", "16:00"],
      "2026-06-27": ["09:00", "11:00", "15:00", "17:00"],
      "2026-06-28": ["10:00", "14:00", "16:00"],
      "2026-06-29": ["08:00", "09:00", "15:00"],
      "2026-06-30": ["11:00", "14:00", "16:00"],
    },
  },
  {
    id: 13,
    ownerId: "o3",
    name: "Cais do Sertão Lab",
    neighborhood: "Bairro do Recife",
    address: "Av. Alfredo Lisboa, 200 - Recife, PE",
    lat: -8.0605,
    lng: -34.8702,
    rating: 5.0,
    pricePerHour: 50,
    amenities: ["Wi-Fi Gig", "Vista para o Mar", "Lounge VIP", "Café Premium"],
    description: "Ao lado do Marco Zero, um espaço de inovação pulsante com vista para o mar.",
    totalCapacity: 70,
    openHours: "24h",
    phone: "(81) 98111-9988",
    website: "caisdosertaolab.com.br",
    spaces: [
      { id: "s1", name: "Boardroom Oceano", capacity: 15, type: "meeting" },
      { id: "s2", name: "Estação Marco Zero", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "15:00", "18:00"],
      "2026-06-27": ["10:00", "14:00", "16:00"],
      "2026-06-28": ["08:00", "10:00", "15:00"],
      "2026-06-29": ["09:00", "11:00", "14:00", "17:00"],
      "2026-06-30": ["10:00", "13:00", "16:00"],
    },
  },
  {
    id: 14,
    ownerId: "o3",
    name: "Encruzilhada Connect",
    neighborhood: "Encruzilhada",
    address: "Largo da Encruzilhada, 55 - Recife, PE",
    lat: -8.0355,
    lng: -34.8851,
    rating: 4.4,
    pricePerHour: 18,
    amenities: ["Wi-Fi", "Ar-condicionado", "Impressora"],
    description: "O melhor custo-benefício da zona norte para você sair do home office.",
    totalCapacity: 20,
    openHours: "08:00 – 18:00",
    phone: "(81) 99666-3322",
    website: "encruzilhadaconnect.com",
    spaces: [
      { id: "s1", name: "Mesa Solo", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Express", capacity: 3, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "09:00", "10:00", "14:00", "15:00"],
      "2026-06-27": ["09:00", "11:00", "14:00", "16:00"],
      "2026-06-28": ["08:00", "10:00", "15:00", "17:00"],
      "2026-06-29": ["09:00", "11:00", "13:00", "15:00"],
      "2026-06-30": ["10:00", "14:00", "16:00"],
    },
  },
  {
    id: 15,
    ownerId: "o3",
    name: "Madalena Office",
    neighborhood: "Madalena",
    address: "R. Real da Torre, 800 - Recife, PE",
    lat: -8.0503,
    lng: -34.9102,
    rating: 4.6,
    pricePerHour: 28,
    amenities: ["Wi-Fi", "Café incluso", "Locker", "Recepção"],
    description: "Conforto e praticidade em uma das vias mais acessíveis do Recife.",
    totalCapacity: 55,
    openHours: "07:30 – 19:30",
    phone: "(81) 98777-1122",
    website: "madalenaoffice.com.br",
    spaces: [
      { id: "s1", name: "Sala de Reunião Prata", capacity: 6, type: "meeting" },
      { id: "s2", name: "Espaço Treinamento", capacity: 15, type: "training" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00", "16:00"],
      "2026-06-27": ["09:00", "11:00", "15:00", "17:00"],
      "2026-06-28": ["08:00", "10:00", "14:00"],
      "2026-06-29": ["09:00", "11:00", "16:00"],
      "2026-06-30": ["10:00", "13:00", "15:00", "17:00"],
    },
  },
  {
    id: 16,
    ownerId: "o3",
    name: "Apipucos Nature Work",
    neighborhood: "Apipucos",
    address: "R. de Apipucos, 1200 - Recife, PE",
    lat: -8.0195,
    lng: -34.9322,
    rating: 4.8,
    pricePerHour: 35,
    amenities: ["Wi-Fi", "Área Verde", "Café", "Pet Friendly"],
    description: "Trabalhe cercado pela natureza às margens do açude de Apipucos.",
    totalCapacity: 30,
    openHours: "08:00 – 18:00",
    phone: "(81) 99111-2244",
    website: "apipucoswork.com.br",
    spaces: [
      { id: "s1", name: "Varanda Foco", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Casarão", capacity: 6, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00"],
      "2026-06-27": ["09:00", "11:00", "15:00"],
      "2026-06-28": ["08:00", "13:00", "16:00"],
      "2026-06-29": ["10:00", "14:00", "17:00"],
      "2026-06-30": ["09:00", "11:00", "15:00"],
    },
  },
  {
    id: 17,
    ownerId: "o2",
    name: "Navegantes Desk",
    neighborhood: "Boa Viagem",
    address: "R. dos Navegantes, 1500 - Recife, PE",
    lat: -8.1288,
    lng: -34.9021,
    rating: 4.9,
    pricePerHour: 45,
    amenities: ["Wi-Fi Gig", "Recepção 24h", "Sala VIP", "Lounge"],
    description: "Infraestrutura corporativa a um quarteirão da praia de Boa Viagem.",
    totalCapacity: 80,
    openHours: "24h",
    phone: "(81) 98888-5533",
    website: "navegantesdesk.com.br",
    spaces: [
      { id: "s1", name: "Sala Executiva", capacity: 10, type: "meeting" },
      { id: "s2", name: "Mesa Panorâmica", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "15:00", "17:00"],
      "2026-06-27": ["08:00", "10:00", "14:00", "16:00"],
      "2026-06-28": ["09:00", "11:00", "13:00", "15:00"],
      "2026-06-29": ["10:00", "14:00", "16:00"],
      "2026-06-30": ["08:00", "09:00", "15:00", "17:00"],
    },
  },
  {
    id: 18,
    ownerId: "o4",
    name: "Caxangá Hub",
    neighborhood: "Caxangá",
    address: "Av. Caxangá, 3000 - Recife, PE",
    lat: -8.0415,
    lng: -34.9450,
    rating: 4.3,
    pricePerHour: 18,
    amenities: ["Wi-Fi", "Estacionamento", "Cozinha Compartilhada"],
    description: "Conexão rápida e espaço amplo na principal avenida da zona oeste.",
    totalCapacity: 50,
    openHours: "07:00 – 20:00",
    phone: "(81) 99555-8877",
    website: "caxangahub.com",
    spaces: [
      { id: "s1", name: "Mesa Flex", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Brainstorm", capacity: 5, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "09:00", "14:00", "15:00"],
      "2026-06-27": ["10:00", "11:00", "13:00", "16:00"],
      "2026-06-28": ["09:00", "10:00", "14:00", "15:00"],
      "2026-06-29": ["08:00", "11:00", "15:00", "17:00"],
      "2026-06-30": ["09:00", "10:00", "14:00", "16:00"],
    },
  },
  {
    id: 19,
    ownerId: "o2",
    name: "Mercado Work",
    neighborhood: "Casa Amarela",
    address: "R. Padre Lemos, 500 - Recife, PE",
    lat: -8.0285,
    lng: -34.9190,
    rating: 4.6,
    pricePerHour: 22,
    amenities: ["Wi-Fi", "Café incluso", "Ar-condicionado"],
    description: "Cultura e negócios se encontram perto do Mercado de Casa Amarela.",
    totalCapacity: 25,
    openHours: "08:00 – 19:00",
    phone: "(81) 98333-4411",
    website: "mercadowork.com.br",
    spaces: [
      { id: "s1", name: "Estação Norte", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Amarela", capacity: 4, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "10:00", "15:00"],
      "2026-06-27": ["08:00", "11:00", "14:00", "16:00"],
      "2026-06-28": ["10:00", "13:00", "15:00"],
      "2026-06-29": ["09:00", "14:00", "17:00"],
      "2026-06-30": ["08:00", "10:00", "16:00"],
    },
  },
  {
    id: 20,
    ownerId: "o2",
    name: "Setúbal Station",
    neighborhood: "Boa Viagem (Setúbal)",
    address: "R. Baltazar Passos, 200 - Recife, PE",
    lat: -8.1420,
    lng: -34.9080,
    rating: 4.7,
    pricePerHour: 30,
    amenities: ["Wi-Fi Gig", "Café Premium", "Locker", "Sala de descanso"],
    description: "Tranquilidade no coração de Setúbal para focar nos seus projetos.",
    totalCapacity: 40,
    openHours: "08:00 – 21:00",
    phone: "(81) 99111-6677",
    website: "setubalstation.com.br",
    spaces: [
      { id: "s1", name: "Sala Sul", capacity: 6, type: "meeting" },
      { id: "s2", name: "Cabine Privativa", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00", "16:00"],
      "2026-06-27": ["09:00", "11:00", "15:00", "17:00"],
      "2026-06-28": ["10:00", "13:00", "15:00"],
      "2026-06-29": ["08:00", "09:00", "14:00", "16:00"],
      "2026-06-30": ["10:00", "11:00", "15:00", "17:00"],
    },
  },
  {
    id: 21,
    ownerId: "o3",
    name: "Praça Work",
    neighborhood: "Tamarineira",
    address: "Estr. do Arraial, 2500 - Recife, PE",
    lat: -8.0345,
    lng: -34.9010,
    rating: 4.5,
    pricePerHour: 26,
    amenities: ["Wi-Fi", "Impressora", "Recepção", "Estacionamento"],
    description: "Próximo à Praça de Parnamirim, ideal para pequenas empresas e autônomos.",
    totalCapacity: 35,
    openHours: "07:30 – 19:30",
    phone: "(81) 98777-5599",
    website: "pracawork.com.br",
    spaces: [
      { id: "s1", name: "Mesa Arraial", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Encontro", capacity: 8, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "14:00", "15:00"],
      "2026-06-27": ["08:00", "10:00", "13:00", "16:00"],
      "2026-06-28": ["09:00", "14:00", "17:00"],
      "2026-06-29": ["10:00", "11:00", "15:00"],
      "2026-06-30": ["08:00", "09:00", "14:00", "16:00"],
    },
  },
  {
    id: 22,
    ownerId: "o3",
    name: "Afogados Business",
    neighborhood: "Afogados",
    address: "Estr. dos Remédios, 1200 - Recife, PE",
    lat: -8.0760,
    lng: -34.9145,
    rating: 4.2,
    pricePerHour: 15,
    amenities: ["Wi-Fi", "Ar-condicionado", "Cozinha"],
    description: "Foco no varejo e atacado local, infraestrutura prática e barata.",
    totalCapacity: 20,
    openHours: "08:00 – 17:00",
    phone: "(81) 99222-3311",
    website: "afogadosbusiness.com",
    spaces: [
      { id: "s1", name: "Estação Logística", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Comercial", capacity: 4, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "09:00", "10:00", "14:00"],
      "2026-06-27": ["09:00", "11:00", "14:00", "15:00"],
      "2026-06-28": ["08:00", "10:00", "13:00"],
      "2026-06-29": ["09:00", "10:00", "14:00", "16:00"],
      "2026-06-30": ["08:00", "11:00", "15:00"],
    },
  },
  {
    id: 23,
    ownerId: "o4",
    name: "Lagoa Tech",
    neighborhood: "Imbiribeira",
    address: "Av. Mal. Mascarenhas de Morais, 4500 - Recife, PE",
    lat: -8.1025,
    lng: -34.9180,
    rating: 4.8,
    pricePerHour: 32,
    amenities: ["Wi-Fi Gig", "Videoconferência", "Estacionamento", "Café incluso"],
    description: "Perto do aeroporto e da Lagoa do Araçá, estratégico para viajantes de negócios.",
    totalCapacity: 65,
    openHours: "07:00 – 22:00",
    phone: "(81) 99888-7744",
    website: "lagoatech.com.br",
    spaces: [
      { id: "s1", name: "Sala Aeroporto", capacity: 12, type: "meeting" },
      { id: "s2", name: "Ilha Mascarenhas", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "14:00", "16:00"],
      "2026-06-27": ["08:00", "10:00", "13:00", "15:00"],
      "2026-06-28": ["09:00", "10:00", "14:00", "16:00"],
      "2026-06-29": ["08:00", "11:00", "15:00", "17:00"],
      "2026-06-30": ["10:00", "13:00", "14:00", "16:00"],
    },
  },
  {
    id: 24,
    ownerId: "o2",
    name: "Rosarinho Office",
    neighborhood: "Rosarinho",
    address: "R. Dr. José Maria, 800 - Recife, PE",
    lat: -8.0375,
    lng: -34.8960,
    rating: 4.6,
    pricePerHour: 28,
    amenities: ["Wi-Fi", "Locker", "Sala de descanso", "Recepção"],
    description: "Ambiente moderno e intimista em um bairro residencial charmoso.",
    totalCapacity: 30,
    openHours: "08:00 – 20:00",
    phone: "(81) 99666-5533",
    website: "rosarinhooffice.com.br",
    spaces: [
      { id: "s1", name: "Mesa Foco", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Rosarinho", capacity: 6, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "15:00"],
      "2026-06-27": ["09:00", "11:00", "14:00", "16:00"],
      "2026-06-28": ["10:00", "13:00", "15:00"],
      "2026-06-29": ["08:00", "09:00", "14:00", "17:00"],
      "2026-06-30": ["09:00", "11:00", "15:00", "16:00"],
    },
  },
  {
    id: 25,
    ownerId: "o3",
    name: "Oficina Work",
    neighborhood: "Várzea",
    address: "R. Armando Tavares, 150 - Recife, PE",
    lat: -8.0530,
    lng: -34.9620,
    rating: 4.9,
    pricePerHour: 38,
    amenities: ["Wi-Fi Gig", "Café Premium", "Lounge", "Ar-condicionado"],
    description: "Perto da Oficina Brennand, um espaço que respira arte e criatividade.",
    totalCapacity: 45,
    openHours: "09:00 – 20:00",
    phone: "(81) 98111-4477",
    website: "oficinawork.com.br",
    spaces: [
      { id: "s1", name: "Sala Cerâmica", capacity: 8, type: "meeting" },
      { id: "s2", name: "Estação Arte", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "14:00", "16:00"],
      "2026-06-27": ["10:00", "13:00", "15:00", "17:00"],
      "2026-06-28": ["09:00", "10:00", "14:00", "16:00"],
      "2026-06-29": ["11:00", "14:00", "15:00", "17:00"],
      "2026-06-30": ["09:00", "10:00", "13:00", "16:00"],
    },
  },
  {
    id: 26,
    ownerId: "o4",
    name: "Prado Jockey Cowork",
    neighborhood: "Prado",
    address: "R. Carlos Gomes, 400 - Recife, PE",
    lat: -8.0645,
    lng: -34.9080,
    rating: 4.5,
    pricePerHour: 22,
    amenities: ["Wi-Fi", "Estacionamento", "Cozinha Compartilhada"],
    description: "Espaço amplo e tranquilo próximo ao Jockey Club, com fácil estacionamento.",
    totalCapacity: 35,
    openHours: "08:00 – 19:00",
    phone: "(81) 98877-1122",
    website: "pradojockeywork.com",
    spaces: [
      { id: "s1", name: "Mesa Focada", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Clube", capacity: 6, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00", "16:00"],
      "2026-06-27": ["09:00", "11:00", "15:00", "17:00"],
      "2026-06-28": ["08:00", "13:00", "15:00"],
      "2026-06-29": ["10:00", "14:00", "16:00"],
      "2026-06-30": ["09:00", "11:00", "15:00"],
    },
  },
  {
    id: 27,
    ownerId: "o2",
    name: "Retiro Sport Hub",
    neighborhood: "Ilha do Retiro",
    address: "R. Dr. João Asfora, 120 - Recife, PE",
    lat: -8.0620,
    lng: -34.9025,
    rating: 4.7,
    pricePerHour: 30,
    amenities: ["Wi-Fi Gig", "Café incluso", "Ar-condicionado", "Lounge"],
    description: "Infraestrutura moderna e dinâmica com vista para o complexo esportivo.",
    totalCapacity: 45,
    openHours: "07:30 – 20:30",
    phone: "(81) 99122-3344",
    website: "retirosporthub.com.br",
    spaces: [
      { id: "s1", name: "Sala Vitória", capacity: 8, type: "meeting" },
      { id: "s2", name: "Estação Ilha", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "15:00"],
      "2026-06-27": ["08:00", "10:00", "14:00", "16:00"],
      "2026-06-28": ["09:00", "11:00", "13:00", "15:00"],
      "2026-06-29": ["10:00", "14:00", "17:00"],
      "2026-06-30": ["08:00", "09:00", "15:00", "16:00"],
    },
  },
  {
    id: 28,
    ownerId: "o3",
    name: "Engenho Valley",
    neighborhood: "Engenho do Meio",
    address: "R. Antônio Curado, 300 - Recife, PE",
    lat: -8.0550,
    lng: -34.9420,
    rating: 4.8,
    pricePerHour: 18,
    amenities: ["Wi-Fi", "Locker", "Sala de descanso", "Bicicletário"],
    description: "Um pólo acessível e inovador na zona oeste, com forte presença de startups.",
    totalCapacity: 50,
    openHours: "08:00 – 22:00",
    phone: "(81) 98333-5566",
    website: "engenhovalley.com.br",
    spaces: [
      { id: "s1", name: "Mesa Valley", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Brainstorm", capacity: 5, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00", "18:00"],
      "2026-06-27": ["09:00", "13:00", "15:00", "19:00"],
      "2026-06-28": ["10:00", "14:00", "16:00"],
      "2026-06-29": ["08:00", "11:00", "15:00", "20:00"],
      "2026-06-30": ["09:00", "14:00", "17:00"],
    },
  },
  {
    id: 29,
    ownerId: "o4",
    name: "Expo Cordeiro Work",
    neighborhood: "Cordeiro",
    address: "Av. Caxangá, 2200 - Recife, PE",
    lat: -8.0490,
    lng: -34.9280,
    rating: 4.4,
    pricePerHour: 24,
    amenities: ["Wi-Fi", "Estacionamento", "Recepção", "Impressora"],
    description: "Localização estratégica em frente ao Parque de Exposições.",
    totalCapacity: 40,
    openHours: "07:00 – 19:00",
    phone: "(81) 99555-2211",
    website: "expocordeiro.work",
    spaces: [
      { id: "s1", name: "Sala Exposição", capacity: 10, type: "meeting" },
      { id: "s2", name: "Estação Base", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "10:00", "14:00", "15:00", "16:00"],
      "2026-06-27": ["11:00", "13:00", "15:00", "17:00"],
      "2026-06-28": ["09:00", "10:00", "14:00"],
      "2026-06-29": ["10:00", "11:00", "15:00", "16:00"],
      "2026-06-30": ["08:00", "09:00", "14:00", "17:00"],
    },
  },
  {
    id: 30,
    ownerId: "o3",
    name: "Iputinga Base",
    neighborhood: "Iputinga",
    address: "R. São Mateus, 150 - Recife, PE",
    lat: -8.0380,
    lng: -34.9350,
    rating: 4.3,
    pricePerHour: 20,
    amenities: ["Wi-Fi", "Ar-condicionado", "Cozinha"],
    description: "Espaço prático e tranquilo, ideal para fugir do trânsito da cidade.",
    totalCapacity: 25,
    openHours: "08:00 – 18:00",
    phone: "(81) 99666-4488",
    website: "iputingabase.com",
    spaces: [
      { id: "s1", name: "Mesa Produtiva", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Branca", capacity: 4, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00"],
      "2026-06-27": ["09:00", "11:00", "15:00", "16:00"],
      "2026-06-28": ["08:00", "13:00", "16:00"],
      "2026-06-29": ["10:00", "14:00", "17:00"],
      "2026-06-30": ["09:00", "11:00", "15:00"],
    },
  },
  {
    id: 31,
    ownerId: "o2",
    name: "Torrões Connect",
    neighborhood: "Torrões",
    address: "R. Antônio Valdevino da Costa, 80 - Recife, PE",
    lat: -8.0580,
    lng: -34.9300,
    rating: 4.6,
    pricePerHour: 18,
    amenities: ["Wi-Fi Gig", "Café", "Locker"],
    description: "Conexão de alta velocidade em um ambiente focado no essencial.",
    totalCapacity: 20,
    openHours: "08:00 – 20:00",
    phone: "(81) 98777-3322",
    website: "torroesconnect.com.br",
    spaces: [
      { id: "s1", name: "Mesa Express", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Encontro", capacity: 3, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "14:00", "15:00"],
      "2026-06-27": ["08:00", "10:00", "13:00", "16:00"],
      "2026-06-28": ["09:00", "14:00", "17:00"],
      "2026-06-29": ["10:00", "11:00", "15:00"],
      "2026-06-30": ["08:00", "09:00", "14:00", "16:00"],
    },
  },
  {
    id: 32,
    ownerId: "o3",
    name: "Bongi Tech",
    neighborhood: "Bongi",
    address: "R. Isaac Markman, 250 - Recife, PE",
    lat: -8.0660,
    lng: -34.9190,
    rating: 4.5,
    pricePerHour: 22,
    amenities: ["Wi-Fi", "Impressora", "Sala de descanso", "Recepção"],
    description: "Instalações corporativas integradas ao dinamismo da zona oeste.",
    totalCapacity: 30,
    openHours: "07:30 – 19:30",
    phone: "(81) 99111-7755",
    website: "bongitech.com.br",
    spaces: [
      { id: "s1", name: "Estação Bongi", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Executiva", capacity: 6, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00", "16:00"],
      "2026-06-27": ["09:00", "11:00", "15:00", "17:00"],
      "2026-06-28": ["10:00", "13:00", "15:00"],
      "2026-06-29": ["08:00", "09:00", "14:00", "16:00"],
      "2026-06-30": ["10:00", "11:00", "15:00", "17:00"],
    },
  },
  {
    id: 33,
    ownerId: "o4",
    name: "San Martin Office",
    neighborhood: "San Martin",
    address: "Av. General San Martin, 1000 - Recife, PE",
    lat: -8.0720,
    lng: -34.9250,
    rating: 4.7,
    pricePerHour: 25,
    amenities: ["Wi-Fi", "Ar-condicionado", "Estacionamento", "Café incluso"],
    description: "Estrutura ágil para reuniões rápidas e rotinas de escritório na avenida principal.",
    totalCapacity: 40,
    openHours: "08:00 – 18:00",
    phone: "(81) 99444-1188",
    website: "sanmartinoffice.com.br",
    spaces: [
      { id: "s1", name: "Sala San Martin", capacity: 8, type: "meeting" },
      { id: "s2", name: "Ilha de Foco", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "09:00", "10:00", "14:00"],
      "2026-06-27": ["09:00", "11:00", "14:00", "15:00"],
      "2026-06-28": ["08:00", "10:00", "13:00"],
      "2026-06-29": ["09:00", "10:00", "14:00", "16:00"],
      "2026-06-30": ["08:00", "11:00", "15:00"],
    },
  },
  {
    id: 34,
    ownerId: "o2",
    name: "Zumbi Criativo",
    neighborhood: "Zumbi",
    address: "R. Tomaz Gonzaga, 50 - Recife, PE",
    lat: -8.0460,
    lng: -34.9150,
    rating: 4.9,
    pricePerHour: 28,
    amenities: ["Wi-Fi Gig", "Pet Friendly", "Lounge", "Café Premium"],
    description: "Um estúdio vibrante e inspirador para criadores e profissionais criativos.",
    totalCapacity: 25,
    openHours: "09:00 – 21:00",
    phone: "(81) 98111-2299",
    website: "zumbicriativo.work",
    spaces: [
      { id: "s1", name: "Mesa Criação", capacity: 1, type: "desk" },
      { id: "s2", name: "Sala Brainstorming", capacity: 5, type: "meeting" },
    ],
    availableSlots: {
      "2026-06-26": ["09:00", "11:00", "14:00", "16:00"],
      "2026-06-27": ["10:00", "13:00", "15:00", "17:00"],
      "2026-06-28": ["09:00", "10:00", "14:00", "16:00"],
      "2026-06-29": ["11:00", "14:00", "15:00", "17:00"],
      "2026-06-30": ["09:00", "10:00", "13:00", "16:00"],
    },
  },
  {
    id: 35,
    ownerId: "o2",
    name: "Campus Workstation",
    neighborhood: "Cidade Universitária",
    address: "Av. Prof. Artur de Sá, 120 - Recife, PE",
    lat: -8.0505,
    lng: -34.9490,
    rating: 4.8,
    pricePerHour: 15,
    amenities: ["Wi-Fi Gig", "Impressora", "Cozinha", "Locker"],
    description: "Pensado para estudantes e pesquisadores, colado na UFPE.",
    totalCapacity: 60,
    openHours: "07:00 – 23:00",
    phone: "(81) 98888-4411",
    website: "campusworkstation.com",
    spaces: [
      { id: "s1", name: "Sala de Estudos", capacity: 4, type: "meeting" },
      { id: "s2", name: "Estação Dev", capacity: 1, type: "desk" },
    ],
    availableSlots: {
      "2026-06-26": ["08:00", "10:00", "14:00", "18:00"],
      "2026-06-27": ["09:00", "13:00", "15:00", "19:00"],
      "2026-06-28": ["10:00", "14:00", "16:00"],
      "2026-06-29": ["08:00", "11:00", "15:00", "20:00"],
      "2026-06-30": ["09:00", "14:00", "17:00"],
    },
  }
];

const SEED_BOOKINGS = [
  { id: "b1",  coworkingId: 1, userId: "u1", userName: "Pedro Lima",     space: "Sala de Reunião A", date: "2026-06-26", time: "09:00", status: "confirmed", createdAt: "2026-06-20T10:00:00Z" },
  { id: "b2",  coworkingId: 1, userId: "u1", userName: "Mariana Costa",  space: "Sala de Reunião B", date: "2026-06-26", time: "14:00", status: "confirmed", createdAt: "2026-06-21T14:00:00Z" },
  { id: "b3",  coworkingId: 1, userId: "u1", userName: "João Alves",     space: "Estação Individual",date: "2026-06-27", time: "09:00", status: "pending",   createdAt: "2026-06-22T09:00:00Z" },
  { id: "b4",  coworkingId: 1, userId: "u1", userName: "Sofia Reis",     space: "Sala de Reunião A", date: "2026-06-27", time: "13:00", status: "confirmed", createdAt: "2026-06-22T11:00:00Z" },
  { id: "b5",  coworkingId: 1, userId: "u1", userName: "Bruno Neto",     space: "Sala de Reunião B", date: "2026-06-28", time: "11:00", status: "cancelled", createdAt: "2026-06-23T08:00:00Z" },
  { id: "b6",  coworkingId: 1, userId: "u1", userName: "Lara Vieira",    space: "Estação Individual",date: "2026-06-28", time: "14:00", status: "confirmed", createdAt: "2026-06-23T16:00:00Z" },
  { id: "b7",  coworkingId: 2, userId: "u1", userName: "Fernanda Dias",  space: "Sala Executiva",    date: "2026-06-26", time: "08:00", status: "confirmed", createdAt: "2026-06-20T12:00:00Z" },
  { id: "b8",  coworkingId: 2, userId: "u1", userName: "Ricardo Pires",  space: "Sala de Treinamento",date:"2026-06-26",time: "13:00", status: "confirmed", createdAt: "2026-06-21T09:00:00Z" },
  { id: "b9",  coworkingId: 2, userId: "u1", userName: "Camila Torres",  space: "Sala Executiva",    date: "2026-06-27", time: "10:00", status: "pending",   createdAt: "2026-06-23T10:00:00Z" },
  { id: "b10", coworkingId: 3, userId: "u1", userName: "Gustavo Melo",   space: "Sala Criativa",     date: "2026-06-26", time: "09:00", status: "confirmed", createdAt: "2026-06-20T15:00:00Z" },
  { id: "b11", coworkingId: 3, userId: "u1", userName: "Aline Santos",   space: "Estação Flex",      date: "2026-06-26", time: "10:00", status: "confirmed", createdAt: "2026-06-21T11:00:00Z" },
  { id: "b12", coworkingId: 3, userId: "u1", userName: "Diego Barros",   space: "Sala Criativa",     date: "2026-06-27", time: "08:00", status: "cancelled", createdAt: "2026-06-22T13:00:00Z" },
];

const SEED_USERS = [
  { id: "u1", name: "Ana Souza",     email: "usuario@demo.com", password: "123456", role: "user",  avatar: "AS" },
  { id: "o1", name: "Carlos Mendes", email: "dono@demo.com",    password: "123456", role: "owner", avatar: "CM" },
  { id: "o2", name: "Paula Freitas", email: "paula@demo.com",   password: "123456", role: "owner", avatar: "PF" },
];

// ─── Keys ───────────────────────────────────────────────────────────────────

const KEYS = {
  coworkings: "cwh:coworkings",
  bookings: "cwh:bookings",
  users: "cwh:users",
  initialized: "cwh:initialized",
};

// ─── Init ────────────────────────────────────────────────────────────────────

export function initDB() {
  if (localStorage.getItem(KEYS.initialized)) return;
  localStorage.setItem(KEYS.coworkings, JSON.stringify(SEED_COWORKINGS));
  localStorage.setItem(KEYS.bookings, JSON.stringify(SEED_BOOKINGS));
  localStorage.setItem(KEYS.users, JSON.stringify(SEED_USERS));
  localStorage.setItem(KEYS.initialized, "1");
}

/** Apaga tudo e volta ao seed — útil para desenvolvimento */
export function resetDB() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  initDB();
}

// ─── Helpers internos ────────────────────────────────────────────────────────

const read = (key) => JSON.parse(localStorage.getItem(key) || "[]");
const write = (key, data) => localStorage.setItem(key, JSON.stringify(data));
const uid = () => Math.random().toString(36).slice(2, 10);

// ─── COWORKINGS ──────────────────────────────────────────────────────────────

export function getAllCoworkings() {
  return read(KEYS.coworkings);
}

export function getCoworkingById(id) {
  return read(KEYS.coworkings).find((c) => c.id === id) || null;
}

export function getCoworkingsByOwner(ownerId) {
  return read(KEYS.coworkings).filter((c) => c.ownerId === ownerId);
}

export function createCoworking(ownerId, data) {
  const list = read(KEYS.coworkings);
  const maxId = list.reduce((m, c) => Math.max(m, c.id), 0);
  const newCw = {
    id: maxId + 1,
    ownerId,
    rating: 0,
    totalCapacity: 0,
    spaces: [],
    availableSlots: _generateDefaultSlots(),
    ...data,
  };
  write(KEYS.coworkings, [...list, newCw]);
  return newCw;
}

export function updateCoworking(id, patch) {
  const list = read(KEYS.coworkings);
  const updated = list.map((c) => (c.id === id ? { ...c, ...patch } : c));
  write(KEYS.coworkings, updated);
  return updated.find((c) => c.id === id);
}

// Generate available slots for the next 14 days
function _generateDefaultSlots() {
  const slots = {};
  const hours = ["08:00","09:00","10:00","11:00","13:00","14:00","15:00","16:00","17:00"];
  for (let i = 1; i <= 14; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    slots[key] = [...hours];
  }
  return slots;
}

// ─── BOOKINGS ────────────────────────────────────────────────────────────────

export function getAllBookings() {
  return read(KEYS.bookings);
}

export function getBookingsByCoworking(coworkingId) {
  return read(KEYS.bookings).filter((b) => b.coworkingId === coworkingId);
}

export function getBookingsByUser(userId) {
  return read(KEYS.bookings).filter((b) => b.userId === userId);
}

/**
 * Cria uma reserva e remove o slot correspondente do coworking.
 * Retorna a reserva criada.
 */
export function createBooking({ coworkingId, userId, userName, userEmail, userPhone, space, date, time, notes }) {
  // 1. Remove o slot do coworking
  const cwList = read(KEYS.coworkings);
  const cwIndex = cwList.findIndex((c) => c.id === coworkingId);
  if (cwIndex === -1) throw new Error("Coworking não encontrado");

  const cw = { ...cwList[cwIndex] };
  const daySlots = cw.availableSlots[date] || [];
  cw.availableSlots = {
    ...cw.availableSlots,
    [date]: daySlots.filter((s) => s !== time),
  };

  // 2. Atualiza receita do coworking
  const earned = cw.pricePerHour || 0;
  cw.revenue = {
    thisMonth: (cw.revenue?.thisMonth || 0) + earned,
    lastMonth: cw.revenue?.lastMonth || 0,
    thisWeek:  (cw.revenue?.thisWeek  || 0) + earned,
  };

  cwList[cwIndex] = cw;
  write(KEYS.coworkings, cwList);

  // 3. Cria a reserva
  const booking = {
    id: "b" + uid(),
    coworkingId,
    userId,
    userName,
    userEmail,
    userPhone,
    space,
    date,
    time,
    notes: notes || "",
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  const bookings = read(KEYS.bookings);
  write(KEYS.bookings, [...bookings, booking]);

  return booking;
}

// ─── AUTH / USERS ────────────────────────────────────────────────────────────

export function authenticate(email, password) {
  const users = read(KEYS.users);
  return users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  ) || null;
}

// ─── UTILS ───────────────────────────────────────────────────────────────────

export function formatDate(dateStr) {
  const [y, m, d] = dateStr.split("-");
  const months = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
  const days   = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
  const date   = new Date(y, m - 1, d);
  return `${days[date.getDay()]}, ${d} ${months[m - 1]}`;
}
