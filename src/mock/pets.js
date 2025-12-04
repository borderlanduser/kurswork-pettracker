export const mockPets = [
  {
    id: 1,
    name: 'Бадди',
    type: 'dog',
    breed: 'Лабрадор',
    age: 3,
    weight: 24.5,
    height: 55,
    // Убрали: lastVetVisit и nextEvent
photos: [
  { date: '15.10.2025', weight: 24.5, height: 55, src: 'styles/images/buddy-1.jpg' },
  { date: '01.04.2025', weight: 23.8, height: 54, src: 'styles/images/buddy-2.jpg' },

  { date: '13.12.2024', weight: 22.5, height: 52, src: 'styles/images/buddy-3.jpg' },
  { date: '03.10.2022', weight: 18.2, height: 45, src: 'styles/images/buddy-4.jpg' }
]

  },
  {
    id: 2,
    name: 'Лулу',
    type: 'cat',
    breed: 'Беспородная кошка',
    age: 2,
    weight: 4.2,
    height: 45,
    photos: [
      { date: '15.10.2025', weight: 4.2, height: 45, src: 'styles/images/lulu-1.jpg' },
      { date: '01.04.2025', weight: 4.1, height: 45, src: 'styles/images/lulu-2.jpg' },
      { date: '13.12.2024', weight: 3.8, height: 35, src: 'styles/images/lulu-3.jpg' },
      { date: '03.10.2023', weight: 1.2, height: 25, src: 'styles/images/lulu-4.jpg' }
    ]
  },
  {
    id: 3,
    name: 'Карамелька',
    type: 'rabbit',
    breed: 'Карликовый кролик',
    age: 1,
    weight: 1.5,
    height: 25,
    photos: [
      { date: '15.10.2025', weight: 1.5, height: 25, src: 'styles/images/caramel-1.jpg' },
      { date: '01.04.2025', weight: 1.2, height: 22, src: 'styles/images/caramel-2.jpg' },
      { date: '13.12.2024', weight: 0.8, height: 18, src: 'styles/images/caramel-3.jpg' },
      { date: '03.10.2024', weight: 0.8, height: 17, src: 'styles/images/caramel-4.jpg' }
    ]
  }
];

// Получаем текущую дату и даты на 3 дня вперед
const getDate = (daysOffset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
};

export const mockActivities = [
  // Сегодня (Day 0)
  {
    id: 101,
    petId: 1,
    type: 'walking',
    date: getDate(0),
    time: '08:00',
    duration: 30,
    distance: 2.1,
    
    status: 'completed',
    title: 'Прогулка'
  },
  {
    id: 102,
    petId: 1,
    type: 'feeding',
    date: getDate(0),
    time: '09:00',
    foodType: 'dry',
    amount: 200,
    
    status: 'completed'
  },
  {
    id: 103,
    petId: 2,
    type: 'feeding',
    date: getDate(0),
    time: '10:00',
    foodType: 'wet',
    amount: 100,
   
    status: 'completed'
  },
  {
    id: 104,
    petId: 1,
    type: 'walking',
    date: getDate(0),
    time: '18:00',
    duration: 45,
    distance: 3.2,
    
    status: 'completed',
    title: 'Прогулка'
  },
  {
    id: 105,
    petId: 3,
    type: 'feeding',
    date: getDate(0),
    time: '19:00',
    foodType: 'natural',
    amount: 50,
    
    status: 'completed'
  },

  // Завтра (Day 1)
  {
    id: 106,
    petId: 1,
    type: 'walking',
    date: getDate(1),
    time: '07:30',
    duration: 35,
    distance: 2.5,
    
    status: 'planned',
    title: 'Прогулка'
  },
  {
    id: 107,
    petId: 2,
    type: 'walking',
    date: getDate(1),
    time: '15:00',
    duration: 20,
    distance: 0.5,
    
    status: 'planned',
    title: 'Прогулка'
  },
  {
    id: 108,
    petId: 1,
    type: 'feeding',
    date: getDate(1),
    time: '12:00',
    foodType: 'wet',
    amount: 150,
    
    status: 'planned'
  },
  {
    id: 109,
    petId: 3,
    type: 'feeding',
    date: getDate(1),
    time: '18:30',
    foodType: 'dry',
    amount: 30,
    
    status: 'planned'
  },

  // Послезавтра (Day 2)
  {
    id: 110,
    petId: 2,
    type: 'walking',
    date: getDate(2),
    time: '11:00',
    duration: 60,
    distance: 6,
    
    status: 'planned',
    title: 'Прогулка'
  },
  {
    id: 111,
    petId: 1,
    type: 'feeding',
    date: getDate(2),
    time: '08:00',
    foodType: 'dry',
    amount: 180,
    
    status: 'planned'
  },
  {
    id: 112,
    petId: 1,
    type: 'walking',
    date: getDate(2),
    time: '17:00',
    duration: 45,
    distance: 4,
    
    status: 'planned',
   title: 'Прогулка'
  },
  {
    id: 113,
    petId: 2,
    type: 'feeding',
    date: getDate(2),
    time: '20:00',
    foodType: 'natural',
    amount: 20,
    
    status: 'planned'
  },
  {
    id: 114,
    petId: 3,
    type: 'feeding',
    date: getDate(2),
    time: '10:00',
    foodType: 'natural',
    amount: 40,
    
    status: 'planned'
  },

  
];

export const mockReminders = [
  {
    id: 201,
    petId: 1,
    type: "vet",
    title: "Визит к ветеринару",
    date: "07.12.2025",
    time: "10:00",
    
  },
  {
    id: 202,
    petId: 1,
    type: "vaccination",
    title: "Плановая вакцинация",
    date: "05.01.2026",
    time: "10:00",
  },
  {
    id: 203,
    petId: 3,
    type: "hygiene",
    title: "Гигиенический осмотр",
    date: "12.01.2026",
    time: "11:00",
  },
  {
    id: 204,
    petId: 2,
    type: "vet",
    title: "Консультация",
    date: "15.01.2026",
    time: "14:30",
    
  },
  {
    id: 205,
    petId: 1,
    type: "procedure",
    title: "Стрижка",
    date: "25.12.2025",
    time: "15:00",
    
  }
];