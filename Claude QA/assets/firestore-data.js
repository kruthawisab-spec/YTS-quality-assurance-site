// ============================================================
// Shared Firestore + Storage data layer (Phase 10 — real backend)
// ES module: <script type="module" src="assets/firestore-data.js"></script>
// Must load AFTER assets/firebase-auth.js (reuses its initialized app).
// Exposes window.ystData for use by ordinary page scripts.
// ============================================================
import { firebaseConfig } from './firebase-config.js';

const SDK_VERSION = '10.12.2';
const BASE = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`;

const configured = !!(firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== '// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAZd9Cal05t6oMLyNUm3MOR5faNPZjJ_2c",
  authDomain: "yts-qa-492d8.firebaseapp.com",
  projectId: "yts-qa-492d8",
  storageBucket: "yts-qa-492d8.firebasestorage.app",
  messagingSenderId: "212297834362",
  appId: "1:212297834362:web:7d3763ebe67797441080c3",
  measurementId: "G-1S7L5Y93LD"
};
let fs = null;   // firestore module functions
let db = null;
let storageMod = null;
let storage = null;
let appPromise = null;

async function getApp(){
  if(!configured) throw new Error('CONFIG_MISSING');
  if(appPromise) return appPromise;
  appPromise = (async () => {
    const { initializeApp, getApps } = await import(`${BASE}/firebase-app.js`);
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    fs = await import(`${BASE}/firebase-firestore.js`);
    db = fs.getFirestore(app);
    storageMod = await import(`${BASE}/firebase-storage.js`);
    storage = storageMod.getStorage(app);
    return app;
  })();
  return appPromise;
}

/* ---------------- Single-document domains (dashboard progress, checklist, calendar) ---------------- */
async function getSingleton(path, fallback){
  await getApp();
  const ref = fs.doc(db, path);
  const snap = await fs.getDoc(ref);
  return snap.exists() ? snap.data() : fallback;
}
async function setSingleton(path, data){
  await getApp();
  const ref = fs.doc(db, path);
  await fs.setDoc(ref, data, { merge: true });
}

const getDashboard = () => getSingleton('appdata/dashboard', { standards:{}, docs:{} });
const setDashboard = (data) => setSingleton('appdata/dashboard', data);

const getChecklist = () => getSingleton('appdata/checklist', {});
const setChecklist = (data) => setSingleton('appdata/checklist', data);

const getCalendar = () => getSingleton('appdata/calendar', { starred:{}, custom:[] });
const setCalendar = (data) => setSingleton('appdata/calendar', data);

/* ---------------- Collections (tasks, documents) ---------------- */
async function listTasks(){
  await getApp();
  const snap = await fs.getDocs(fs.collection(db, 'tasks'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
async function addTask(task){
  await getApp();
  const ref = await fs.addDoc(fs.collection(db, 'tasks'), task);
  return ref.id;
}
async function updateTask(id, patch){
  await getApp();
  await fs.updateDoc(fs.doc(db, 'tasks', id), patch);
}
async function deleteTask(id){
  await getApp();
  await fs.deleteDoc(fs.doc(db, 'tasks', id));
}

async function listDocuments(){
  await getApp();
  const snap = await fs.getDocs(fs.collection(db, 'documents'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
async function addDocumentMeta(meta){
  await getApp();
  const ref = await fs.addDoc(fs.collection(db, 'documents'), meta);
  return ref.id;
}
async function deleteDocumentMeta(id){
  await getApp();
  await fs.deleteDoc(fs.doc(db, 'documents', id));
}

/* ---------------- File storage (Firebase Storage) ---------------- */
async function uploadFile(file, pathPrefix){
  await getApp();
  const path = `${pathPrefix}/${Date.now()}-${file.name}`;
  const storageRef = storageMod.ref(storage, path);
  await storageMod.uploadBytes(storageRef, file);
  const url = await storageMod.getDownloadURL(storageRef);
  return { url, path };
}
async function deleteFileByPath(path){
  await getApp();
  try{ await storageMod.deleteObject(storageMod.ref(storage, path)); }
  catch(e){ console.warn('ลบไฟล์ใน Storage ไม่สำเร็จ (อาจถูกลบไปแล้ว)', e); }
}

window.ystData = {
  isConfigured: () => configured,
  getDashboard, setDashboard,
  getChecklist, setChecklist,
  getCalendar, setCalendar,
  listTasks, addTask, updateTask, deleteTask,
  listDocuments, addDocumentMeta, deleteDocumentMeta,
  uploadFile, deleteFileByPath,
};
