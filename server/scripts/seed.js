import 'dotenv/config'
import { randomUUID } from 'node:crypto'
import { pool, query } from '../src/db.js'
const categories=[['Unaza','rings'],['Qafore','necklaces'],['Varëse','pendants'],['Byzylykë','bracelets'],['Vathë','earrings']]
const catalog=[
 ['RJ-001','unaze-solitare-aurelia','Unazë Solitare Aurelia','Unaza',129,159,'Argjend 925 · Zirkon','https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85','best'],
 ['RJ-002','qafore-luna-gold','Qafore Luna Gold','Qafore',89,null,'Çelik inox · Veshje ari','https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85','new'],
 ['RJ-003','vath-perla','Vathë Pearl Drops','Vathë',74,null,'Argjend 925 · Perla','https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85',null],
 ['RJ-004','byzylyk-eclat','Byzylyk Éclat','Byzylykë',105,null,'Çelik inox · Veshje ari','https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85','best'],
 ['RJ-005','unaze-minimal-gold','Unazë Minimal Gold','Unaza',69,null,'Argjend 925 · Veshje ari','https://images.unsplash.com/photo-1603561596112-0a132b757442?auto=format&fit=crop&w=1000&q=85',null],
 ['RJ-006','varse-celeste','Varëse Celeste','Varëse',95,null,'Argjend 925','https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85','new']
]
try {
 const categoryMap=new Map()
 for(const [name,slug] of categories){let [r]=await query('SELECT id FROM Category WHERE slug=?',[slug]);if(!r){const cid=randomUUID();await query('INSERT INTO Category(id,name,slug) VALUES(?,?,?)',[cid,name,slug]);r={id:cid}}else await query('UPDATE Category SET name=? WHERE id=?',[name,r.id]);categoryMap.set(name,r.id)}
 for(const [sku,slug,name,category,price,discount,material,image,badge] of catalog){let [p]=await query('SELECT id FROM Product WHERE sku=?',[sku]);if(!p){p={id:randomUUID()};await query('INSERT INTO Product(id,sku,slug,name,description,categoryId,material,regularPrice,discountPrice,stock,minStock,featured,newArrival,bestSeller,active,updatedAt) VALUES(?,?,?,?,?,?,?,?,?,20,3,?,?,?,1,UTC_TIMESTAMP(3))',[p.id,sku,slug,name,`${name}, e përzgjedhur me kujdes nga Royal Jewelry.`,categoryMap.get(category),material,price*100,discount?discount*100:null,badge==='best',badge==='new',badge==='best'])}else await query('UPDATE Product SET slug=?,name=?,categoryId=?,material=?,regularPrice=?,discountPrice=?,active=1,updatedAt=UTC_TIMESTAMP(3) WHERE id=?',[slug,name,categoryMap.get(category),material,price*100,discount?discount*100:null,p.id]);if(!(await query('SELECT id FROM ProductImage WHERE productId=? LIMIT 1',[p.id])).length)await query('INSERT INTO ProductImage(id,productId,url,alt,position) VALUES(?,?,?,?,0)',[randomUUID(),p.id,image,name])}
 console.log(`Seeded ${categories.length} categories and ${catalog.length} products.`)
} finally { await pool.end() }
