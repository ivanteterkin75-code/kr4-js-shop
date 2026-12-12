/* data.js — данные магазина и чистые функции для работы с массивом товаров */

const CATEGORIES = {
  sea: "Морские",
  forest: "Лесные",
  fantasy: "Сказочные"
};

// Единая структура товара: id, title, category, price, discountPercent, rating, isAvailable + описательные поля
const products =
[
  {
    "id": 1,
    "title": "Мягкая косатка",
    "category": "sea",
    "price": 1890,
    "discountPercent": 10,
    "rating": 4.9,
    "isAvailable": true,
    "size": 40,
    "material": "Плюш, полиэстер",
    "filler": "Гипоаллергенное волокно",
    "age": "от 0 лет",
    "description": "Большая плюшевая косатка с чёрно-белым окрасом и вышитыми глазками. Мягкая, приятная на ощупь, отлично подходит для сна и игр.",
    "image": "https://avatars.mds.yandex.net/i?id=27777196841b737ca3a678c867c2dcb4_l-5487382-images-thumbs&n=13"
  },
  {
    "id": 2,
    "title": "Осьминог",
    "category": "sea",
    "price": 1290,
    "discountPercent": 0,
    "rating": 4.7,
    "isAvailable": true,
    "size": 30,
    "material": "Плюш, полиэстер",
    "filler": "Гипоаллергенное волокно",
    "age": "от 0 лет",
    "description": "Яркий осьминог с длинными щупальцами, которые можно обнимать.",
    "image": "https://avatars.mds.yandex.net/get-mpic/12306721/2a0000019acecaced99193e155603cd57129/orig"
  },
  {
    "id": 3,
    "title": "Дельфин",
    "category": "sea",
    "price": 1490,
    "discountPercent": 15,
    "rating": 4.6,
    "isAvailable": true,
    "size": 35,
    "material": "Плюш, полиэстер",
    "filler": "Гипоаллергенное волокно",
    "age": "от 0 лет",
    "description": "Нежно-голубой дельфин с гладким плюшевым покрытием.",
    "image": "https://avatars.mds.yandex.net/get-mpic/20488668/pic91f6d03b2ca08b46268fac718f27ce46/orig"
  },
  {
    "id": 4,
    "title": "Плюшевый мишка",
    "category": "forest",
    "price": 1590,
    "discountPercent": 0,
    "rating": 4.8,
    "isAvailable": true,
    "size": 45,
    "material": "Плюш, полиэстер",
    "filler": "Гипоаллергенное волокно",
    "age": "от 0 лет",
    "description": "Классический мишка с бантом, любимая игрушка для всей семьи.",
    "image": "https://avatars.mds.yandex.net/get-mpic/17783564/2a0000019b3c4373631ea09d84caaaf0b99d/orig"
  },
  {
    "id": 5,
    "title": "Зайка",
    "category": "forest",
    "price": 990,
    "discountPercent": 5,
    "rating": 4.5,
    "isAvailable": true,
    "size": 28,
    "material": "Плюш, полиэстер",
    "filler": "Гипоаллергенное волокно",
    "age": "от 0 лет",
    "description": "Зайка с длинными ушками, помещается в руки малыша.",
    "image": "https://avatars.mds.yandex.net/get-mpic/19837167/2a0000019f88eb5ee39d54213e2893ea2a05/orig"
  },
  {
    "id": 6,
    "title": "Лисёнок",
    "category": "forest",
    "price": 1190,
    "discountPercent": 0,
    "rating": 4.4,
    "isAvailable": true,
    "size": 32,
    "material": "Плюш, полиэстер",
    "filler": "Гипоаллергенное волокно",
    "age": "от 0 лет",
    "description": "Рыжий лисёнок с пушистым хвостом.",
    "image": "https://avatars.mds.yandex.net/get-mpic/14917431/2a00000198f51d69c39f69de0019947c566a/orig"
  },
  {
    "id": 7,
    "title": "Единорог",
    "category": "fantasy",
    "price": 1690,
    "discountPercent": 20,
    "rating": 4.9,
    "isAvailable": true,
    "size": 38,
    "material": "Плюш, полиэстер",
    "filler": "Гипоаллергенное волокно",
    "age": "от 0 лет",
    "description": "Единорог с разноцветной гривой и золотым рогом.",
    "image": "https://avatars.mds.yandex.net/get-mpic/14885375/2a000001978945ab674030e98db4c92b1600/orig"
  },
  {
    "id": 8,
    "title": "Динозавр",
    "category": "fantasy",
    "price": 1390,
    "discountPercent": 0,
    "rating": 4.3,
    "isAvailable": false,
    "size": 36,
    "material": "Плюш, полиэстер",
    "filler": "Гипоаллергенное волокно",
    "age": "от 0 лет",
    "description": "Добрый зелёный динозаврик с мягкими шипами.",
    "image": "https://avatars.mds.yandex.net/i?id=7a44663f02c71e6b00bcbf73e1eabe5b_l-4216017-images-thumbs&n=13"
  }
];

function formatPrice(price) {
  return new Intl.NumberFormat("ru-RU").format(price) + " ₽";
}

function calculateFinalPrice(price, discountPercent) {
  return Math.round(price * (1 - discountPercent / 100));
}

function getFinalPrice(product) {
  return calculateFinalPrice(product.price, product.discountPercent);
}

function findProductById(list, id) {
  return list.find(product => product.id === Number(id));
}

function searchProducts(list, query) {
  const normalized = query.trim().toLowerCase();
  if (normalized === "") {
    return list;
  }
  return list.filter(product => product.title.toLowerCase().includes(normalized));
}

function filterProductsByCategory(list, category) {
  if (category === "all") {
    return list;
  }
  return list.filter(product => product.category === category);
}

function filterAvailableProducts(list) {
  return list.filter(product => product.isAvailable);
}

function sortProducts(list, mode) {
  const copy = [...list]; // исходный массив не меняем
  switch (mode) {
    case "price-asc":
      copy.sort((a, b) => getFinalPrice(a) - getFinalPrice(b));
      break;
    case "price-desc":
      copy.sort((a, b) => getFinalPrice(b) - getFinalPrice(a));
      break;
    case "title-asc":
      copy.sort((a, b) => a.title.localeCompare(b.title, "ru"));
      break;
    case "rating-desc":
      copy.sort((a, b) => b.rating - a.rating);
      break;
    default:
      break;
  }
  return copy;
}

function calculateAveragePrice(list) {
  if (list.length === 0) {
    return 0;
  }
  const total = list.reduce((sum, product) => sum + getFinalPrice(product), 0);
  return Math.round(total / list.length);
}
