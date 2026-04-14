/**
 * Scientific Shark - Database Module
 * Simula um banco de dados SQL usando IndexedDB (nativo do browser)
 * Em produção, substituir por backend com MySQL/PostgreSQL + Node.js/Python
 *
 * ESTRUTURA SQL EQUIVALENTE:
 *
 * CREATE TABLE users (
 *   id INTEGER PRIMARY KEY AUTOINCREMENT,
 *   name TEXT NOT NULL,
 *   email TEXT UNIQUE NOT NULL,
 *   password TEXT NOT NULL,  -- Em produção: hash bcrypt
 *   gender TEXT NOT NULL,
 *   avatar TEXT,
 *   created_at DATETIME DEFAULT CURRENT_TIMESTAMP
 * );
 */

const DB_NAME = "ScientificSharkDB";
const DB_VERSION = 1;
const USERS_STORE = "users";

let db = null;

function openDB() {
  return new Promise((resolve, reject) => {
    if (db) return resolve(db);

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const database = event.target.result;

      // Cria tabela "users" se não existir
      if (!database.objectStoreNames.contains(USERS_STORE)) {
        const store = database.createObjectStore(USERS_STORE, {
          keyPath: "id",
          autoIncrement: true,
        });
        store.createIndex("email", "email", { unique: true });
        store.createIndex("name", "name", { unique: false });
        console.log("[DB] Tabela 'users' criada com sucesso.");
      }
    };

    request.onsuccess = (event) => {
      db = event.target.result;
      console.log("[DB] Conexão com banco de dados estabelecida.");
      resolve(db);
    };

    request.onerror = (event) => {
      console.error("[DB] Erro ao abrir banco:", event.target.error);
      reject(event.target.error);
    };
  });
}

// INSERT INTO users (name, email, password, gender, avatar) VALUES (...)
async function registerUser(name, email, password, gender, avatar = "") {
  const database = await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction(USERS_STORE, "readwrite");
    const store = tx.objectStore(USERS_STORE);

    const hashedPassword = btoa(password + "_shark_salt"); // Simulação - Em produção use bcrypt

    const user = {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      gender,
      avatar,
      created_at: new Date().toISOString(),
    };

    const request = store.add(user);

    request.onsuccess = () => {
      console.log("[DB] Usuário registrado com ID:", request.result);
      resolve({ success: true, id: request.result, user });
    };

    request.onerror = () => {
      if (request.error.name === "ConstraintError") {
        reject({ success: false, message: "Este e-mail já está cadastrado." });
      } else {
        reject({ success: false, message: "Erro ao cadastrar usuário." });
      }
    };
  });
}

// SELECT * FROM users WHERE email = ? AND password = ?
async function loginUser(email, password) {
  const database = await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction(USERS_STORE, "readonly");
    const store = tx.objectStore(USERS_STORE);
    const index = store.index("email");

    const request = index.get(email.toLowerCase());

    request.onsuccess = () => {
      const user = request.result;
      if (!user) {
        reject({ success: false, message: "E-mail não encontrado." });
        return;
      }

      const hashedPassword = btoa(password + "_shark_salt");
      if (user.password !== hashedPassword) {
        reject({ success: false, message: "Senha incorreta." });
        return;
      }

      const { password: _, ...safeUser } = user;
      resolve({ success: true, user: safeUser });
    };

    request.onerror = () =>
      reject({ success: false, message: "Erro ao fazer login." });
  });
}

// SELECT * FROM users WHERE id = ?
async function getUserById(id) {
  const database = await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction(USERS_STORE, "readonly");
    const store = tx.objectStore(USERS_STORE);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function saveSession(user) {
  sessionStorage.setItem("shark_user", JSON.stringify(user));
}

function getSession() {
  const data = sessionStorage.getItem("shark_user");
  return data ? JSON.parse(data) : null;
}

function clearSession() {
  sessionStorage.removeItem("shark_user");
}

window.SharkDB = {
  openDB,
  registerUser,
  loginUser,
  getUserById,
  saveSession,
  getSession,
  clearSession,
};