import { createServer } from 'vite';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import assert from 'node:assert/strict';
import { checkDate, nextStatus } from '../../../backend/src/modules/booking/rules.js';
import { BOOKING_ACTION as A, BOOKING_STATUS as S } from '../../../contracts/domain.js';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../../', import.meta.url)));
const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' }, server: { middlewareMode: true }, appType: 'custom' });
const results = [];
async function run(id, name, fn) {
  try { const actual = await fn(); results.push({ id, name, ...actual }); }
  catch (e) { results.push({ id, name, status: 'ERROR', actual: e.message }); }
}
const start = new Date('2030-01-02T02:00:00Z');
const row = { status: S.CONFIRMED, start_at: start, end_at: new Date(+start + 3600000) };
try {
 await run('TC-UR-01', 'Ngày đặt cuối cửa sổ +7', () => {
   checkDate('2030-01-09', new Date('2030-01-01T17:00:00Z'));
   return { status:'PASS', actual:'Ngày +7 được chấp nhận (hàm checkDate).' };
 });
 await run('TC-UR-02', 'Check-in đúng giờ bắt đầu', () => {
   assert.equal(nextStatus(row,A.CHECK_IN,start),S.IN_USE);
   return { status:'PASS', actual:'CONFIRMED → IN_USE tại start.' };
 });
 await run('TC-UR-03', 'Check-in sớm 1 giây', () => {
   assert.throws(()=>nextStatus(row,A.CHECK_IN,new Date(+start-1000)),{code:'INVALID_TIME'});
   return { status:'PASS', actual:'INVALID_TIME tại start−1 giây.' };
 });
 await run('TC-UR-04', 'Check-in tại phút 15', () => {
   assert.throws(()=>nextStatus(row,A.CHECK_IN,new Date(+start+900000)),{code:'INVALID_STATE'});
   return { status:'PASS', actual:'INVALID_STATE tại start+15 phút.' };
 });
 await run('TC-UR-05', 'Thẻ phòng có đơn của chính sinh viên', async () => {
   const {default: Card} = await server.ssrLoadModule('/frontend/src/features/discovery/SpaceCard.jsx');
   const html = renderToStaticMarkup(React.createElement(Card,{space:{id:1,name:'A101',capacity:5,availableSeats:4,hasOwnBooking:true},onOpen:()=>{}}));
   const wrong = html.includes('Bạn đã có đơn vào giờ này ở một phòng khác.');
   return { status:wrong?'FAIL':'PASS', actual:wrong?'SSR hiển thị “ở một phòng khác” ngay cả khi cờ thuộc phòng đang hiển thị.':'Không thấy thông báo sai.' };
 });
 await run('TC-UR-06', 'Đối chiếu số route và lịch chỗ trống', async () => {
   const {pages} = await server.ssrLoadModule('/frontend/src/app/routes.jsx');
   const doc = await readFile('docs/ui/README.md','utf8');
   const mismatch = doc.includes('13 [đường dẫn]') && pages.length !== 13 && pages.some(p=>p.path==='/student/calendar');
   return { status:mismatch?'FAIL':'PASS', actual:'Registry: '+pages.length+' route; tài liệu ghi '+(doc.includes('13 [đường dẫn]')?'13':'số khác')+' route; có /student/calendar.' };
 });
} finally { await server.close(); }
console.log(JSON.stringify(results,null,2));
