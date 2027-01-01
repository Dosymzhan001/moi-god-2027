/* Хранилище в вашем Firebase: вход через Google, данные в Firestore, работа без интернета.
   Страница (app.js) обращается к нему через window.claude.use('db') и use('downloads'). */
import {initializeApp} from 'firebase/app';
import {initializeAuth, browserLocalPersistence, indexedDBLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, signInWithCredential, onAuthStateChanged, signOut, connectAuthEmulator} from 'firebase/auth';
import {initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, collection, getDoc, getDocFromCache, setDoc, deleteDoc, onSnapshot, writeBatch, connectFirestoreEmulator, terminate, clearIndexedDbPersistence, waitForPendingWrites} from 'firebase/firestore';

const cfg = window.FIREBASE || {}, view = document.querySelector('#view'), nav = document.querySelector('nav');
const fire = (n, detail) => dispatchEvent(new CustomEvent(n, {detail}));
const screen = (title, text, btn, fn) => {
  nav.hidden = true;
  view.innerHTML = '<div class="gate"><picture><source media="(prefers-color-scheme:dark)" srcset="img/city-n.webp"><img src="img/city.webp" alt="" width="2640" height="550"></picture><section><h1></h1><p></p></section></div>';
  view.querySelector('h1').textContent = title; view.querySelector('p').textContent = text;
  if (btn) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'login'; b.textContent = btn; b.onclick = () => fn(b); view.querySelector('section').append(b); }
};

let ready; const db = new Promise(r => { ready = r; });
window.claude = {use: n => n === 'db' ? db : Promise.resolve(n === 'downloads' ? {save: async ({filename, data}) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }} : null)};

/* без интернета Firestore ждёт ответа сервера, хотя запись уже лежит в телефоне: долго не ждём */
const local = p => new Promise((ok, no) => { p.then(ok, e => { fire('cloud-error', e); no(e); }); setTimeout(ok, 900); });
function store(fs, uid) {
  const root = 'users/' + uid + '/', snap = s => ({id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata});
  const ref = path => { const r = doc(fs, root + path); return {
    id: r.id, path,
    get: () => Promise.race([getDoc(r), new Promise((_, no) => setTimeout(no, 4000))]).catch(() => getDocFromCache(r)).then(snap, () => ({id: r.id, exists: false, data: () => undefined})),
    set: d => local(setDoc(r, d)), update: d => local(setDoc(r, d, {merge: true})), merge: d => local(setDoc(r, d, {merge: true})), delete: () => local(deleteDoc(r))
  }; };
  return {
    doc: ref,
    collection: c => { const q = collection(fs, root + c); return {
      doc: id => ref(c + '/' + (id || doc(q).id)),
      onSnapshot: (f, bad) => onSnapshot(q, {includeMetadataChanges: true}, s => f({docs: s.docs.map(snap), metadata: s.metadata}), e => { fire('cloud-error', e); bad && bad(e); })
    }; },
    /* загрузка копии: [[путь, данные], …] */
    load: async list => { for (let i = 0; i < list.length; i += 400) { const b = writeBatch(fs); for (const [p, d] of list.slice(i, i + 400)) b.set(doc(fs, root + p), d); await b.commit(); } }
  };
}

if (!cfg.apiKey) screen('Сайт настраивается', 'Осталось подключить хранилище. Загляните чуть позже.');
else {
  const app = initializeApp(cfg);
  const auth = initializeAuth(app, {persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver});
  const fs = initializeFirestore(app, {ignoreUndefinedProperties: true, localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})});
  if (cfg.test) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings: true}); connectFirestoreEmulator(fs, '127.0.0.1', 8080); window.testLogin = (sub, email) => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({sub, email, email_verified: true}))); }
  const WHY = {'auth/popup-blocked': 'Браузер не дал открыть окно входа. Разрешите всплывающие окна и нажмите ещё раз.', 'auth/network-request-failed': 'Нет интернета. Для первого входа он нужен.', 'auth/unauthorized-domain': 'Этот адрес сайта не добавлен в настройках Firebase.'};
  const login = async b => { b.disabled = true; try { const g = new GoogleAuthProvider(); g.setCustomParameters({prompt: 'select_account'}); await signInWithPopup(auth, g); } catch (e) { b.disabled = false; const t = WHY[e.code] || (/popup-closed|cancelled/.test(e.code) ? '' : 'Войти не получилось. Попробуйте ещё раз.'); if (t) view.querySelector('p').textContent = t; } };
  const gate = t => screen('Мой 2027 год', t || 'Личный сайт. Войдите в свой аккаунт Google, чтобы открыть записи.', 'Войти через Google', login);
  let inside = false, leaving = false, denied = '';
  /* выход стирает копию данных с этого устройства, поэтому сначала всё отправляем в облако */
  const leave = async () => { if (!await Promise.race([waitForPendingWrites(fs).then(() => true, () => false), new Promise(r => setTimeout(r, 5000))])) return false; leaving = true; await signOut(auth); try { await terminate(fs); await clearIndexedDbPersistence(fs); } catch (e) { /* другая вкладка ещё открыта */ } location.reload(); return true; };
  window.Cloud = {leave, email: () => auth.currentUser && auth.currentUser.email};
  addEventListener('cloud-error', async e => { if (e.detail && e.detail.code === 'permission-denied' && !denied) { denied = 'Этот аккаунт не подходит. Войдите в аккаунт владельца сайта.'; sessionStorage.setItem('denied', denied); await signOut(auth); } });
  onAuthStateChanged(auth, u => {
    if (u && !inside) { inside = true; nav.hidden = false; view.innerHTML = '<div class="head"><div class="wrap"><h1>Мой 2027 год</h1><p>Загружаю ваши данные…</p></div></div>'; ready(store(fs, u.uid)); fire('cloud-in'); }
    else if (!u && inside) { if (!leaving) location.reload(); }
    else if (!u) { let t = ''; try { t = sessionStorage.getItem('denied') || ''; sessionStorage.removeItem('denied'); } catch (e) { /* нет доступа */ } gate(t); }
  });
}
if ('serviceWorker' in navigator && location.protocol === 'https:' || window.FIREBASE && window.FIREBASE.test) navigator.serviceWorker.register('sw.js').catch(() => {});
