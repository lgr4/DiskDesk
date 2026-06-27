# CoworkHub — Frontend

Frontend React para reserva de espaços em coworkings, com modo usuário e modo proprietário.

O app usa Leaflet para exibir um mapa de Recife, permite selecionar espaços, escolher data/horário e confirmar reservas via modal.

## Estrutura do projeto

```
src/
  App.jsx                   # Aplicação principal com rota entre usuário e proprietário
  App.css                   # Estilos globais e UI
  index.js                  # Ponto de entrada React
  components/
    MapView.jsx             # Mapa com Leaflet e marcadores interativos
    Sidebar.jsx             # Painel lateral com detalhes e seleção de slots
    BookingModal.jsx        # Modal de reserva e confirmação
    LoginPage.jsx           # Tela de login
    owner/
      OwnerList.jsx         # Lista de coworkings do proprietário
      OwnerDashboard.jsx    # Painel de detalhes e reservas do proprietário
  data/
    db.js                   # Mock backend em localStorage e funções de CRUD
```

## Como rodar

```bash
npm install
npm start
```

Abra `http://localhost:3000` no navegador.

## Funcionalidades

- Tela de login com usuário comum e proprietário
- Mapa interativo com Leaflet e marcadores de coworkings
- Seleção de coworking via mapa e sidebar lateral
- Visualização de informações, preço, rating e comodidades
- Escolha de espaço, data e horário disponíveis
- Reserva com formulário de usuário e tela de confirmação
- Modo proprietário com lista de coworkings, painel de gestão e detalhes de reservas
- Dados persistidos em `localStorage` através de `src/data/db.js`

## Observações

- O mapa usa Leaflet + OpenStreetMap
- A base de dados é mock e inicializada no primeiro acesso
- O app atual não possui backend real nem autenticação externa

## Tecnologias

- React 18
- react-scripts 5
- Leaflet 1.9.4
- react-leaflet 4.2.1
- CSS puro
- LocalStorage para persistência de dados mock
