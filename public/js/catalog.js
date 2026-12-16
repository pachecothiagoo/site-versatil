const WHATSAPP = "5548999077968"; // número lido da faixada, confirme antes de divulgar // coloque aqui o número da loja com DDI e DDD, ex: 5548999999999
const FREE = 299;
const SZ = ["P", "M", "G", "GG"],
  PANTS = ["38", "40", "42", "44"],
  BELT = ["90", "100", "110"];
const C = {
  pr: ["#14120f", "Preto"],
  of: ["#efe9dc", "Off-white"],
  gr: ["#4a4640", "Grafite"],
  ar: ["#cdbf9f", "Areia"],
  mr: ["#1d2a44", "Marinho"],
  ol: ["#5b5a3a", "Oliva"],
  vi: ["#8a2b2b", "Vinho"],
  ca: ["#a4733f", "Caramelo"],
  jn: ["#25324a", "Jeans"],
  ma: ["#3a2412", "Marrom"],
  ve: ["#5b6a58", "Verde"],
  li: ["#d9ceb4", "Linho"],
};
const photos = [
  "",
  "./assets/images/1-6.jpg",
  "./assets/images/3-1.jpg",
  "./assets/images/1-3.jpg",
  "./assets/images/1-4.jpg",
  "./assets/images/3-2.jpg",
  "./assets/images/1-7.jpg",
  "./assets/images/1-2.jpg",
  "./assets/images/2-1.jpg",
  "./assets/images/2-2.jpg",
  "./assets/images/2-3.jpg",
  "./assets/images/3-3.jpg",
  "./assets/images/2-4.jpg",
  "./assets/images/3-4.jpg",
  "./assets/images/2-7.jpg",
  "./assets/images/2-9.jpg",
  "./assets/images/3-5.jpg",
  "./assets/images/2-8.jpg",
  "./assets/images/3-6.jpg",
];
const films = {
  look: "./assets/videos/look.mp4",
  loja: "./assets/videos/loja.mp4",
};
C.az = ["#abcee4", "Azul claro"];
const mk = (id, n, c, p, s, k, z) => ({ id, n, c, p, s, k: k.split(" "), z });
const P = [
  mk(1, "Camiseta Essencial", "Camisetas", 89.9, "tee", "pr of gr", SZ),
  mk(2, "Camiseta Oversized", "Camisetas", 99.9, "tee", "ar pr ol", SZ),
  mk(3, "Camiseta Slim Premium", "Camisetas", 109.9, "tee", "ol mr vi of", SZ),
  mk(4, "Polo Piquet", "Camisas", 129.9, "polo", "mr pr of", SZ),
  mk(5, "Polo Clássica", "Camisas", 139.9, "polo", "vi ve gr", SZ),
  mk(6, "Camisa Social Slim", "Camisas", 149.9, "long", "az of mr pr", SZ),
  mk(7, "Camisa de Linho", "Camisas", 169.9, "long", "of li ve", SZ),
  mk(8, "Calça Chino", "Calças", 189.9, "pants", "ar ca ol", PANTS),
  mk(9, "Calça Jeans Reta", "Calças", 199.9, "pants", "jn pr gr", PANTS),
  mk(10, "Calça de Alfaiataria", "Calças", 229.9, "pants", "pr gr mr", PANTS),
  mk(11, "Calça Jogger Sarja", "Calças", 169.9, "pants", "ol pr ca", PANTS),
  mk(12, "Bermuda Sarja", "Calças", 119.9, "shorts", "ol ar pr", PANTS),
  mk(13, "Bermuda Jeans", "Calças", 129.9, "shorts", "jn pr", PANTS),
  mk(14, "Jaqueta Bomber", "Agasalhos", 289.9, "long", "pr ol mr", SZ),
  mk(15, "Jaqueta Jeans", "Agasalhos", 259.9, "long", "jn pr", SZ),
  mk(16, "Moletom Canguru", "Agasalhos", 199.9, "long", "gr pr vi", SZ),
  mk(17, "Moletom Gola Careca", "Agasalhos", 179.9, "long", "gr of mr", SZ),
  mk(18, "Cinto de Couro", "Acessórios", 79.9, "belt", "ma pr", BELT),
];
