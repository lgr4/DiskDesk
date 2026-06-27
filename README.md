# CoworkHub — MVP Frontend

Plataforma de centralização de reservas em coworkings. Interface estilo mapa (Google Maps) com sidebar lateral e modal de reserva.

## Estrutura

```
src/
  components/
    MapView.jsx       # Mapa interativo com Leaflet + pins customizados
    Sidebar.jsx       # Painel lateral com infos do coworking e horários
    BookingModal.jsx  # Formulário de reserva + tela de confirmação
  data/
    coworkings.js     # Mock data dos coworkings (substituir por API)
  App.jsx             # Orquestrador principal
  App.css             # Todos os estilos
```

## Como rodar

```bash
npm install
npm start
```

Acessa em `http://localhost:3000`

## Funcionalidades implementadas

- [x] Mapa centralizado em Recife com Leaflet (OpenStreetMap)
- [x] Pins animados (pulso idle, para ao selecionar)
- [x] Labels dos coworkings ao hover
- [x] Sidebar deslizante com:
  - Infos do espaço (nome, bairro, preço, rating, comodidades)
  - Seletor de espaço (sala de reunião, estação individual etc.)
  - Seletor de data
  - Grid de horários disponíveis
- [x] Modal de reserva com formulário
- [x] Tela de confirmação com resumo

## Próximos passos (MVP → v1)

- [ ] Integrar API de mapas real (Google Maps ou Mapbox para maior controle visual)
- [ ] Backend para persistência de reservas
- [ ] Autenticação do usuário
- [ ] Filtros por tipo de espaço, preço, capacidade
- [ ] Disponibilidade em tempo real
- [ ] Confirmação por e-mail (SendGrid ou similar)
- [ ] Geolocalização automática do usuário (`navigator.geolocation`)

## Stack

- React 18
- Leaflet 1.9.4 + react-leaflet (mapa)
- CSS puro (sem framework UI)
- Dados mock em `/src/data/coworkings.js`
