/**
 * Safety Matching Game - Backend (Google Apps Script)
 *
 * วางโค้ดนี้ในโปรเจกต์ Apps Script ที่ผูกกับ Google Sheet ID:
 *   1onYozXtGJHb8eDPYfHDbatBHEZNg9IySC0eIDNWujH8
 *
 * แล้ว Deploy > Manage deployments > แก้ไข deployment เดิม (เวอร์ชันใหม่)
 * ให้ Execute as: Me, Who has access: Anyone
 * เพื่อให้ URL เดิมนี้ใช้งานได้กับทั้งบันทึกคะแนน (POST) และดึง Leaderboard (GET):
 *   https://script.google.com/macros/s/AKfycbyTpl7lOjrXKYpf6NfABvUG1zzhZkQ9A6OYnbkIov0QuREv_UiDa8pCoBR_zC0qPc2Iaw/exec
 */

const SHEET_ID = '1onYozXtGJHb8eDPYfHDbatBHEZNg9IySC0eIDNWujH8';
const SHEET_NAME = 'Scores'; // เปลี่ยนชื่อ tab ในชีทให้ตรงกับตัวแปรนี้ (หรือแก้ชื่อในตัวแปรให้ตรงกับชีทที่มีอยู่)

function getSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['employee_id', 'name', 'department', 'time_seconds', 'played_at']);
  }
  return sheet;
}

// รับคะแนนจากเกม (fetch แบบ POST, content-type: application/x-www-form-urlencoded)
function doPost(e) {
  const sheet = getSheet_();
  const p = e.parameter || {};
  sheet.appendRow([
    p.employee_id || '',
    p.name || '',
    p.department || '',
    p.time_seconds || '',
    p.played_at || new Date().toISOString()
  ]);
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// คืนค่า leaderboard ทั้งหมดเป็น JSON เมื่อเรียกด้วย GET ?action=list
function doGet(e) {
  const sheet = getSheet_();
  const values = sheet.getDataRange().getValues();
  const headers = values.shift() || [];
  const records = values
    .filter(row => row.some(cell => cell !== '' && cell !== null))
    .map(row => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i]; });
      return obj;
    });
  return ContentService
    .createTextOutput(JSON.stringify(records))
    .setMimeType(ContentService.MimeType.JSON);
}
