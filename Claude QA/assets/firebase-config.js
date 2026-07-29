// ============================================================
// 🔧 ตั้งค่า Firebase — แก้ไขไฟล์นี้ไฟล์เดียวด้วยค่าจริงจากโปรเจกต์ของคุณ
// ============================================================
// วิธีหาค่าเหล่านี้:
// 1. ไปที่ https://console.firebase.google.com และสร้างโปรเจกต์ (หรือเปิดโปรเจกต์เดิม)
// 2. ไปที่ ⚙ Project settings → แท็บ General → เลื่อนลงไปที่ "Your apps"
// 3. ถ้ายังไม่มีเว็บแอป ให้กด "Add app" เลือกไอคอน Web (</>) แล้วตั้งชื่อ เช่น "yasothon-qa"
// 4. คัดลอกค่าจากอ็อบเจกต์ firebaseConfig ที่ Firebase แสดงให้ มาวางแทนค่าด้านล่างนี้ทั้งหมด
//
// อย่าลืม (ดูรายละเอียดเพิ่มเติมในคำอธิบายท้ายไฟล์ login.html):
// - เปิดใช้งาน Authentication → Sign-in method → Email/Password
// - เปิดใช้งาน Firestore Database (โหมด production พร้อมตั้งกฎความปลอดภัยตามที่แนะนำ)
// - สร้างบัญชีผู้ใช้และกำหนด role ใน Firestore collection "users"
// ============================================================

export const firebaseConfig = {
  apiKey: "AIzaSyAZd9Cal05t6oMLyNUm3MOR5faNPZjJ_2c",
  authDomain: "yts-qa-492d8.firebaseapp.com",
  projectId: "yts-qa-492d8",
  storageBucket: "yts-qa-492d8.firebasestorage.app",
  messagingSenderId: "212297834362",
  appId: "1:212297834362:web:7d3763ebe67797441080c3",
  measurementId: "G-1S7L5Y93LD"
};

// เนื่องจาก Firebase Email/Password ต้องการรูปแบบอีเมล ระบบจะเติมโดเมนสมมุติให้อัตโนมัติ
// เมื่อผู้ใช้กรอกเฉพาะชื่อผู้ใช้ (เช่น "Kruthawisab" จะกลายเป็น "Kruthawisab@yasothon-internal.app")
// เปลี่ยนค่านี้ได้ตามต้องการ ไม่จำเป็นต้องเป็นโดเมนที่มีอยู่จริง
export const PSEUDO_EMAIL_DOMAIN = "@yasothon-internal.app";
