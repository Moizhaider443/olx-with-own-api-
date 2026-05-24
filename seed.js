import bcrypt from 'bcryptjs';
import db from './db.js';

const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get('seller');
if (!existingUser) {
  const hash = bcrypt.hashSync('seller123', 10);
  db.prepare("INSERT INTO users (username, password, firstName, lastName, email) VALUES (?, ?, ?, ?, ?)").run(
    'seller', hash, 'Default', 'Seller', 'seller@olx.com'
  );
}
const SELLER_ID = db.prepare('SELECT id FROM users WHERE username = ?').get('seller').id;

const IMG = (id) => `https://picsum.photos/seed/${id}`;

function imgs(base, count = 4) {
  return Array.from({ length: count }, (_, i) =>
    `${IMG(base)}-${i + 1}/400/300`
  );
}

const products = [
  { title: 'iPhone 15 Pro Max', description: 'Latest Apple iPhone with A17 Pro chip, 256GB storage, Deep Purple', price: 1299, category: 'Mobile Phones', brand: 'Apple', img: imgs('iphone15') },
  { title: 'Samsung Galaxy S24 Ultra', description: 'Samsung flagship with S-Pen, 256GB, Titanium Gray', price: 1199, category: 'Mobile Phones', brand: 'Samsung', img: imgs('galaxys24') },
  { title: 'Honda Civic 2024', description: 'Honda Civic 2024 model, 1.5L Turbo, 50,000 km, excellent condition', price: 25000, category: 'Cars', brand: 'Honda', img: imgs('civic2024') },
  { title: 'Toyota Corolla 2023', description: 'Toyota Corolla 2023, 1.8L, 30,000 km, well maintained', price: 22000, category: 'Cars', brand: 'Toyota', img: imgs('corolla2023') },
  { title: 'Honda CG 125', description: 'Honda CG 125 2024 model, 5,000 km driven, first owner', price: 1800, category: 'Motorcycles', brand: 'Honda', img: imgs('cg125') },
  { title: '3 Bedroom House DHA', description: 'Beautiful 3-bedroom house in DHA Phase 6, 200 sq yd, fully furnished', price: 85000, category: 'Houses', brand: 'DHA', img: imgs('house1') },
  { title: 'Sony Bravia 55" 4K TV', description: 'Sony Bravia 55-inch 4K Ultra HD Smart LED TV, Android TV', price: 1200, category: 'TV & Video', brand: 'Sony', img: imgs('sonytv') },
  { title: 'iPad Pro M4', description: 'Apple iPad Pro 12.9-inch M4 chip, 256GB Wi-Fi, Space Black', price: 1099, category: 'Tablets', brand: 'Apple', img: imgs('ipadpro') },
  { title: '200 Sq Yd Plot Bahria', description: 'Residential plot in Bahria Town Phase 8, 200 sq yd, corner location', price: 45000, category: 'Land & Plots', brand: 'Bahria Town', img: imgs('plot1') },
  { title: 'Samsung Galaxy Tab S9', description: 'Samsung Galaxy Tab S9 11-inch, 256GB Wi-Fi, Graphite', price: 799, category: 'Tablets', brand: 'Samsung', img: imgs('tabs9') },
  { title: 'Yamaha YBR 125', description: 'Yamaha YBR 125 2023, 12,000 km, well maintained, registered', price: 1500, category: 'Motorcycles', brand: 'Yamaha', img: imgs('ybr125') },
  { title: 'LG 65" OLED TV', description: 'LG OLED 65-inch 4K Smart TV, Dolby Vision, perfect for home theater', price: 2200, category: 'TV & Video', brand: 'LG', img: imgs('lgoled') },
  { title: '2 Bedroom Apartment Gulberg', description: '2-bedroom apartment in Gulberg, 1,200 sq ft, brand new building', price: 40000, category: 'Houses', brand: 'Gulberg', img: imgs('apt1') },
  { title: 'OnePlus 12', description: 'OnePlus 12 512GB, 16GB RAM, Flow Emerald, Snapdragon 8 Gen 3', price: 899, category: 'Mobile Phones', brand: 'OnePlus', img: imgs('oneplus12') },
  { title: '500 Sq Yd Commercial Plot', description: 'Commercial plot in Blue Area Islamabad, 500 sq yd, main boulevard', price: 180000, category: 'Land & Plots', brand: 'CDA', img: imgs('plot2') },
  { title: 'Suzuki GSX 150', description: 'Suzuki GSX 150, 2024, only 2,000 km, like new condition', price: 2200, category: 'Motorcycles', brand: 'Suzuki', img: imgs('gsx150') },
  { title: 'Mercedes-Benz E-Class', description: 'Mercedes E-Class 2022, 3.0L V6, 25,000 km, premium interior', price: 65000, category: 'Cars', brand: 'Mercedes', img: imgs('mercedes') },
  { title: 'Samsung 85" QLED TV', description: 'Samsung 85-inch QLED 4K Smart TV, 120Hz, Quantum HDR', price: 4500, category: 'TV & Video', brand: 'Samsung', img: imgs('samsungtv') },
  { title: 'Google Pixel 8 Pro', description: 'Google Pixel 8 Pro 128GB, Obsidian, Tensor G3, amazing camera', price: 999, category: 'Mobile Phones', brand: 'Google', img: imgs('pixel8') },
  { title: 'Studio Apartment Clifton', description: 'Studio apartment in Clifton, 500 sq ft, fully furnished, sea view', price: 25000, category: 'Houses', brand: 'Clifton', img: imgs('studio1') },
  { title: 'Lenovo Legion Tab', description: 'Lenovo Legion Tab 8.8-inch, 256GB, gaming tablet, 144Hz display', price: 599, category: 'Tablets', brand: 'Lenovo', img: imgs('legiontab') },
  { title: 'BMW 330i 2023', description: 'BMW 330i M Sport 2023, 2.0L Turbo, 15,000 km, white', price: 55000, category: 'Cars', brand: 'BMW', img: imgs('bmw330') },
  { title: 'Xiaomi Mi 14 Ultra', description: 'Xiaomi 14 Ultra 512GB, 16GB RAM, Leica camera system', price: 799, category: 'Mobile Phones', brand: 'Xiaomi', img: imgs('xiaomi14') },
  { title: '7 Marla House Johar Town', description: '7 Marla house in Johar Town, 2-storey, 4 bedrooms, brand new', price: 65000, category: 'Houses', brand: 'Johar Town', img: imgs('house2') },
];

const insert = db.prepare(
  'INSERT INTO products (title, description, price, category, brand, thumbnail, images, userId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
);

const existing = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
if (existing === 0) {
  const tx = db.transaction(() => {
    for (const p of products) {
      insert.run(p.title, p.description, p.price, p.category, p.brand, p.img[0], JSON.stringify(p.img), SELLER_ID);
    }
  });
  tx();
  console.log(`Seeded ${products.length} products`);
} else {
  console.log(`Database already has ${existing} products, skipping seed`);
}
