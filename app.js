/**
 * Scientific Shark - App Controller
 * Gerencia navegação entre páginas e abas
 */

document.addEventListener("DOMContentLoaded", async () => {
    // Inicializa banco de dados
    await window.SharkDB.openDB();
  
    // Checa se já tem sessão ativa
    const session = window.SharkDB.getSession();
    if (session) {
      showMainApp(session);
    } else {
      showPage("auth-page");
    }
  
    // ── AUTH TABS ──
    document.querySelectorAll(".auth-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".auth-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const target = tab.dataset.tab;
        document.querySelectorAll(".auth-form").forEach((f) => f.classList.remove("active"));
        document.getElementById(target).classList.add("active");
        clearMessages();
      });
    });
  
    // ── FORMULÁRIO DE LOGIN ──
    document.getElementById("form-login").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value;
      const password = document.getElementById("login-password").value;
      const btn = e.target.querySelector(".btn-primary");
  
      setLoading(btn, true);
      clearMessages();
  
      try {
        const result = await window.SharkDB.loginUser(email, password);
        window.SharkDB.saveSession(result.user);
        showMessage("msg-login", "Acesso autorizado! Entrando...", "success");
        setTimeout(() => showMainApp(result.user), 800);
      } catch (err) {
        showMessage("msg-login", err.message, "error");
      } finally {
        setLoading(btn, false);
      }
    });
  
    // ── FORMULÁRIO DE CADASTRO ──
    document.getElementById("form-register").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value;
      const email = document.getElementById("reg-email").value;
      const password = document.getElementById("reg-password").value;
      const gender = document.getElementById("reg-gender").value;
      const btn = e.target.querySelector(".btn-primary");
  
      if (password.length < 6) {
        showMessage("msg-register", "Senha deve ter pelo menos 6 caracteres.", "error");
        return;
      }
  
      setLoading(btn, true);
      clearMessages();
  
      try {
        const result = await window.SharkDB.registerUser(name, email, password, gender);
        showMessage("msg-register", "Conta criada com sucesso! Faça o login.", "success");
        e.target.reset();
        setTimeout(() => {
          document.querySelector('[data-tab="form-login"]').click();
        }, 1500);
      } catch (err) {
        showMessage("msg-register", err.message, "error");
      } finally {
        setLoading(btn, false);
      }
    });
  
    // ── NAV TABS (NOTÍCIAS / PUBLICAÇÕES) ──
    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".nav-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
  
        const target = tab.dataset.tab;
        document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
        document.getElementById(target).classList.add("active");
  
        // Move indicador
        const idx = [...document.querySelectorAll(".nav-tab")].indexOf(tab);
        const indicator = document.querySelector(".nav-indicator");
        if (indicator) {
          indicator.style.width = `${100 / document.querySelectorAll(".nav-tab").length}%`;
          indicator.style.left = `${(idx * 100) / document.querySelectorAll(".nav-tab").length}%`;
        }
      });
    });
  
    // Inicializa indicador
    const navTabs = document.querySelectorAll(".nav-tab");
    const indicator = document.querySelector(".nav-indicator");
    if (indicator && navTabs.length) {
      indicator.style.width = `${100 / navTabs.length}%`;
      indicator.style.left = "0%";
    }
  
    // ── LOGOUT ──
    document.getElementById("btn-logout").addEventListener("click", () => {
      window.SharkDB.clearSession();
      showPage("auth-page");
      document.getElementById("form-login").reset();
      document.getElementById("form-register").reset();
    });
  });
  
  // ── HELPERS ──
  
  function showPage(id) {
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  }
  
  function showMainApp(user) {
    // Preenche dados do usuário no header
    const initials = user.name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  
    document.getElementById("header-avatar").textContent = initials;
    document.getElementById("header-username").textContent = user.name.split(" ")[0];
  
    showPage("main-page");
  
    // Ativa primeira aba
    document.querySelector(".nav-tab").click();
  }
  
  function showMessage(id, text, type) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = `msg ${type} show`;
  }
  
  function clearMessages() {
    document.querySelectorAll(".msg").forEach((m) => m.classList.remove("show"));
  }
  
  function setLoading(btn, loading) {
    if (loading) {
      btn.dataset.original = btn.innerHTML;
      btn.innerHTML = `<span><span class="spinner"></span>Processando...</span>`;
      btn.disabled = true;
    } else {
      btn.innerHTML = btn.dataset.original || btn.innerHTML;
      btn.disabled = false;
    }
  }