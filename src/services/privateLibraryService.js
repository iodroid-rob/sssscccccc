// Persistent Per-Login Private Book & Chapter PDF Library (IndexedDB + Web Crypto)

const DB_NAME = 'examcraft_private_library';
const DB_VERSION = 1;
const SESSION_KEY = 'examcraft_library_session';

function openLibraryDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('users')) {
        db.createObjectStore('users', { keyPath: 'username' });
      }
      if (!db.objectStoreNames.contains('books')) {
        const bookStore = db.createObjectStore('books', { keyPath: 'id' });
        bookStore.createIndex('owner', 'owner', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open local library database'));
  });
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSalt() {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getCurrentLibraryUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.username) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function logoutLibraryUser() {
  localStorage.removeItem(SESSION_KEY);
}

export async function registerLibraryUser({ username, password, displayName, schoolName }) {
  const cleanUser = String(username || '').trim().toLowerCase();
  if (!cleanUser || cleanUser.length < 3) {
    throw new Error('Username / Email must be at least 3 characters.');
  }
  if (!password || password.length < 4) {
    throw new Error('Password must be at least 4 characters.');
  }

  const db = await openLibraryDb();

  // Check if user already exists
  const existing = await new Promise((resolve, reject) => {
    const tx = db.transaction('users', 'readonly');
    const req = tx.objectStore('users').get(cleanUser);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  if (existing) {
    throw new Error('An account with this username/email already exists. Please log in.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const userRecord = {
    username: cleanUser,
    displayName: String(displayName || cleanUser).trim(),
    schoolName: String(schoolName || 'My School').trim(),
    salt,
    passwordHash,
    createdAt: Date.now()
  };

  await new Promise((resolve, reject) => {
    const tx = db.transaction('users', 'readwrite');
    tx.objectStore('users').put(userRecord);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  const session = {
    username: userRecord.username,
    displayName: userRecord.displayName,
    schoolName: userRecord.schoolName
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function loginLibraryUser({ username, password }) {
  const cleanUser = String(username || '').trim().toLowerCase();
  if (!cleanUser || !password) {
    throw new Error('Please enter both username/email and password.');
  }

  const db = await openLibraryDb();
  const userRecord = await new Promise((resolve, reject) => {
    const tx = db.transaction('users', 'readonly');
    const req = tx.objectStore('users').get(cleanUser);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  if (!userRecord) {
    throw new Error('Account not found. Please check your username or sign up.');
  }

  const candidateHash = await hashPassword(password, userRecord.salt);
  if (candidateHash !== userRecord.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  const session = {
    username: userRecord.username,
    displayName: userRecord.displayName,
    schoolName: userRecord.schoolName
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function listPrivateBooks(owner) {
  if (!owner) return [];
  const db = await openLibraryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('books', 'readonly');
    const index = tx.objectStore('books').index('owner');
    const req = index.getAll(owner);
    req.onsuccess = () => {
      const list = Array.isArray(req.result) ? req.result : [];
      list.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function createPrivateBook({ owner, title, subject, classLevel }) {
  if (!owner) throw new Error('You must be logged in to save private books.');
  const db = await openLibraryDb();
  const now = Date.now();
  const book = {
    id: `priv-book-${now}-${Math.random().toString(36).slice(2, 7)}`,
    owner,
    title: String(title || '').trim(),
    subject: String(subject || 'General').trim(),
    classLevel: String(classLevel || 'Class 8').trim(),
    isPrivate: true,
    chapters: [],
    createdAt: now,
    updatedAt: now
  };

  await new Promise((resolve, reject) => {
    const tx = db.transaction('books', 'readwrite');
    tx.objectStore('books').put(book);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return book;
}

export async function deletePrivateBook(bookId, owner) {
  const db = await openLibraryDb();
  const existing = await new Promise((resolve, reject) => {
    const tx = db.transaction('books', 'readonly');
    const req = tx.objectStore('books').get(bookId);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  if (!existing || existing.owner !== owner) return;

  await new Promise((resolve, reject) => {
    const tx = db.transaction('books', 'readwrite');
    tx.objectStore('books').delete(bookId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function addChapterToPrivateBook(bookId, owner, chapter) {
  const db = await openLibraryDb();
  const existing = await new Promise((resolve, reject) => {
    const tx = db.transaction('books', 'readonly');
    const req = tx.objectStore('books').get(bookId);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  if (!existing || existing.owner !== owner) {
    throw new Error('Book not found or unauthorized.');
  }

  const newChapter = {
    id: `priv-ch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: String(chapter.title || 'Untitled Chapter').trim(),
    pdfName: chapter.pdfName || 'document.pdf',
    pageCount: Number(chapter.pageCount) || 1,
    isScanned: Boolean(chapter.isScanned),
    extractedText: String(chapter.extractedText || '').trim(),
    uploadedAt: Date.now()
  };

  const updated = {
    ...existing,
    chapters: [...(existing.chapters || []), newChapter],
    updatedAt: Date.now()
  };

  await new Promise((resolve, reject) => {
    const tx = db.transaction('books', 'readwrite');
    tx.objectStore('books').put(updated);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return updated;
}

export async function deleteChapterFromPrivateBook(bookId, owner, chapterId) {
  const db = await openLibraryDb();
  const existing = await new Promise((resolve, reject) => {
    const tx = db.transaction('books', 'readonly');
    const req = tx.objectStore('books').get(bookId);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  if (!existing || existing.owner !== owner) {
    throw new Error('Book not found or unauthorized.');
  }

  const updated = {
    ...existing,
    chapters: (existing.chapters || []).filter((c) => c.id !== chapterId),
    updatedAt: Date.now()
  };

  await new Promise((resolve, reject) => {
    const tx = db.transaction('books', 'readwrite');
    tx.objectStore('books').put(updated);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return updated;
}
