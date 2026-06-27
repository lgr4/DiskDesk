// Mock user accounts for demo
export const users = [
  {
    id: "u1",
    name: "Ana Souza",
    email: "usuario@demo.com",
    password: "123456",
    role: "user",
    avatar: "AS",
  },
  {
    id: "o1",
    name: "Carlos Mendes",
    email: "dono@demo.com",
    password: "123456",
    role: "owner",
    avatar: "CM",
    ownedCoworkingIds: [1, 2, 3],
  },
];

export const authenticate = (email, password) => {
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  return user || null;
};
